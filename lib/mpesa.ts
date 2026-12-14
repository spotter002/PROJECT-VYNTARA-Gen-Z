import { env } from "@/lib/env";
import { mpesaCallbackSchema } from "@/lib/validations";

export class MpesaError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.status = status;
  }
}

export function isMpesaConfigured() {
  return Boolean(
    env.MPESA_CONSUMER_KEY &&
      env.MPESA_CONSUMER_SECRET &&
      env.MPESA_PASSKEY &&
      env.MPESA_CALLBACK_URL
  );
}

export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("254") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 10) return `254${digits.slice(1)}`;
  if (digits.startsWith("7") && digits.length === 9) return `254${digits}`;
  throw new MpesaError("Invalid Kenyan phone number", 400);
}

/** Daraja expects YYYYMMDDHHmmss in Africa/Nairobi. */
export function nairobiTimestamp(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("year")}${get("month")}${get("day")}${get("hour")}${get(
    "minute"
  )}${get("second")}`;
}

export function stkPassword(shortcode: string, passkey: string, timestamp: string) {
  return Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");
}

function baseUrl() {
  return env.MPESA_ENV === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";
}

async function accessToken() {
  const auth = Buffer.from(
    `${env.MPESA_CONSUMER_KEY}:${env.MPESA_CONSUMER_SECRET}`
  ).toString("base64");
  const res = await fetch(
    `${baseUrl()}/oauth/v1/generate?grant_type=client_credentials`,
    {
      headers: { Authorization: `Basic ${auth}` },
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new MpesaError("Could not authenticate with M-Pesa", 502);
  }
  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) throw new MpesaError("M-Pesa token missing", 502);
  return data.access_token;
}

export type StkResult = {
  simulated: boolean;
  merchantRequestId: string;
  checkoutRequestId: string;
  customerMessage: string;
};

export async function stkPush(input: {
  phone: string;
  amount: number;
  accountReference: string;
  description: string;
}): Promise<StkResult> {
  const phone = normalizePhone(input.phone);
  const amount = Math.round(input.amount);
  if (amount < 1) throw new MpesaError("Amount must be at least KES 1", 400);

  // Local development without Daraja credentials: return a simulation marker.
  // Production never simulates — checkout fails loudly instead of pretending.
  if (!isMpesaConfigured()) {
    if (env.NODE_ENV === "production") {
      throw new MpesaError("M-Pesa is not configured", 503);
    }
    return {
      simulated: true,
      merchantRequestId: `SIM-MR-${Date.now()}`,
      checkoutRequestId: `SIM-CO-${Date.now()}`,
      customerMessage: "Simulated STK push (development mode)",
    };
  }

  const timestamp = nairobiTimestamp();
  const token = await accessToken();
  const payload = {
    BusinessShortCode: env.MPESA_SHORTCODE,
    Password: stkPassword(env.MPESA_SHORTCODE, env.MPESA_PASSKEY!, timestamp),
    Timestamp: timestamp,
    TransactionType: "CustomerPayBillOnline",
    Amount: amount,
    PartyA: phone,
    PartyB: env.MPESA_SHORTCODE,
    PhoneNumber: phone,
    CallBackURL: env.MPESA_CALLBACK_URL,
    AccountReference: input.accountReference.slice(0, 12),
    TransactionDesc: input.description.slice(0, 100),
  };

  const res = await fetch(`${baseUrl()}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok || data.ResponseCode !== "0") {
    const message =
      (data.errorMessage as string) ||
      (data.ResponseDescription as string) ||
      "M-Pesa request failed";
    throw new MpesaError(message, 502);
  }

  return {
    simulated: false,
    merchantRequestId: String(data.MerchantRequestID ?? ""),
    checkoutRequestId: String(data.CheckoutRequestID ?? ""),
    customerMessage: String(data.CustomerMessage ?? "Check your phone"),
  };
}

export type ParsedCallback = {
  merchantRequestId: string;
  checkoutRequestId: string;
  resultCode: number;
  resultDesc: string;
  receipt?: string;
  amount?: number;
  phone?: string;
};

export function parseCallback(body: unknown): ParsedCallback {
  const parsed = mpesaCallbackSchema.safeParse(body);
  if (!parsed.success) throw new MpesaError("Invalid M-Pesa callback payload", 400);
  const callback = parsed.data.Body.stkCallback;
  const items = callback.CallbackMetadata?.Item ?? [];
  const find = (name: string) => items.find((item) => item.Name === name)?.Value;
  const receipt = find("MpesaReceiptNumber");
  const amount = find("Amount");
  return {
    merchantRequestId: callback.MerchantRequestID,
    checkoutRequestId: callback.CheckoutRequestID,
    resultCode: callback.ResultCode,
    resultDesc: callback.ResultDesc,
    receipt: receipt ? String(receipt) : undefined,
    amount: amount !== undefined ? Number(amount) : undefined,
    phone: find("PhoneNumber") ? String(find("PhoneNumber")) : undefined,
  };
}

/**
 * Pure outcome resolver so the webhook can be tested without a database.
 * Guards against amount tampering and duplicate callbacks.
 */
export function resolvePaymentOutcome(
  payment: { status: string; amount: number },
  callback: ParsedCallback
): { status: "SUCCESS" | "FAILED" | "CANCELLED" | "IGNORED"; reason?: string } {
  if (payment.status !== "PENDING") {
    return { status: "IGNORED", reason: "Already processed" };
  }
  if (callback.resultCode !== 0) {
    return {
      status: callback.resultCode === 1032 ? "CANCELLED" : "FAILED",
      reason: callback.resultDesc,
    };
  }
  if (typeof callback.amount === "number" && callback.amount < payment.amount) {
    return { status: "FAILED", reason: "Amount mismatch" };
  }
  if (typeof callback.amount === "number" && callback.amount > payment.amount) {
    return { status: "FAILED", reason: "Amount mismatch" };
  }
  return { status: "SUCCESS" };
}

export function isAllowedMpesaSource(ip: string) {
  const allowlist = (env.MPESA_ALLOWED_IPS ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  if (allowlist.length === 0) return true; // rely on callback payload validation
  return allowlist.includes(ip);
}
