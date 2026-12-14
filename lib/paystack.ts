import crypto from "node:crypto";
import { env } from "@/lib/env";

export function isPaystackConfigured() {
  return Boolean(env.PAYSTACK_SECRET_KEY);
}

export type PaystackInit = {
  authorizationUrl: string;
  reference: string;
  simulated: boolean;
};

export async function initializePaystack(input: {
  email: string;
  amountKes: number;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}): Promise<PaystackInit> {
  if (!isPaystackConfigured()) {
    if (env.NODE_ENV === "production") {
      throw new Error("Card payments are not configured");
    }
    return {
      authorizationUrl: `/api/payments/paystack/simulate?reference=${encodeURIComponent(
        input.reference
      )}`,
      reference: input.reference,
      simulated: true,
    };
  }

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: input.email,
      amount: Math.round(input.amountKes) * 100, // Paystack works in kobo/cents
      currency: "KES",
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: input.metadata ?? {},
    }),
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as {
    status?: boolean;
    data?: { authorization_url?: string; reference?: string };
    message?: string;
  };
  if (!res.ok || !data.status || !data.data?.authorization_url) {
    throw new Error(data.message || "Could not start card payment");
  }
  return {
    authorizationUrl: data.data.authorization_url,
    reference: data.data.reference ?? input.reference,
    simulated: false,
  };
}

export function verifyPaystackSignature(
  rawBody: string,
  signature: string | null
): boolean {
  const secret = env.PAYSTACK_SECRET_KEY;
  if (!secret || !signature) return false;
  const expected = crypto
    .createHmac("sha512", secret)
    .update(rawBody)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
