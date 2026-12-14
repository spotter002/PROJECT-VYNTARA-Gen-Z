import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { contactSchema } from "@/lib/validations";
import { rateLimit, rateLimitKey } from "@/lib/rate-limit";
import {
  getClientIp,
  isSameOrigin,
  passesHoneypot,
  sameOriginError,
  verifyCaptcha,
} from "@/lib/security";
import { sendContactNotification } from "@/lib/email";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return sameOriginError();

  const limit = await rateLimit(rateLimitKey("contact", request), 5, 60_000);
  if (!limit.success) {
    return NextResponse.json({ error: "Too many messages. Try again shortly." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check your message" },
      { status: 400 }
    );
  }

  if (!passesHoneypot(parsed.data.honeypot)) {
    return NextResponse.json({ error: "Rejected" }, { status: 400 });
  }

  const captcha = await verifyCaptcha(parsed.data.captchaToken, getClientIp(request));
  if (!captcha) {
    return NextResponse.json({ error: "Captcha verification failed" }, { status: 400 });
  }

  try {
    await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        message: parsed.data.message,
      },
    });
    void sendContactNotification({
      name: parsed.data.name,
      email: parsed.data.email,
      message: parsed.data.message,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("[contact]", (error as Error).message);
    return NextResponse.json({ error: "Could not send message" }, { status: 500 });
  }
}
