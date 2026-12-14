import { NextResponse } from "next/server";

export function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

/** Blocks cross-site form posts. Webhooks use signature verification instead. */
export function isSameOrigin(request: Request) {
  // Browsers set this from the real request context and JavaScript cannot forge it.
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "same-origin" || fetchSite === "none") return true;

  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin navigations may omit Origin
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function sameOriginError() {
  return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
}

/**
 * Verify Cloudflare Turnstile. In production a missing secret is a hard fail;
 * local development without keys is allowed so the store can be tested.
 */
export async function verifyCaptcha(
  token: string | undefined,
  ip?: string
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.error("[captcha] TURNSTILE_SECRET_KEY missing in production");
      return false;
    }
    return true;
  }
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body, cache: "no-store" }
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (error) {
    console.error("[captcha] verification failed:", (error as Error).message);
    return false;
  }
}

/** Simple bot trap: real clients leave this hidden input empty. */
export function passesHoneypot(value: string | undefined) {
  return !value || value.trim().length === 0;
}
