import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { quoteSchema } from "@/lib/validations";
import { rateLimit, rateLimitKey } from "@/lib/rate-limit";
import {
  getClientIp,
  isSameOrigin,
  passesHoneypot,
  sameOriginError,
  verifyCaptcha,
} from "@/lib/security";
import { sendQuoteReceived } from "@/lib/email";
import { isCloudinaryConfigured } from "@/lib/cloudinary";

function validAttachment(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    if (isCloudinaryConfigured()) {
      return parsed.hostname === "res.cloudinary.com";
    }
    return parsed.hostname === "res.cloudinary.com" || parsed.hostname === "images.unsplash.com";
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return sameOriginError();

  const limit = await rateLimit(rateLimitKey("quote", request), 5, 60_000);
  if (!limit.success) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check your details" },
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

  const attachments = parsed.data.attachments.filter(validAttachment);

  try {
    const quote = await prisma.quoteRequest.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        serviceType: parsed.data.serviceType,
        itemType: parsed.data.itemType,
        quantity: parsed.data.quantity,
        deadline: parsed.data.deadline,
        description: parsed.data.description,
        colors: parsed.data.colors,
        budgetRange: parsed.data.budgetRange,
        attachments,
        consent: true,
        status: "NEW",
      },
    });

    void sendQuoteReceived({
      name: quote.name,
      email: quote.email,
      serviceType: quote.serviceType,
      itemType: quote.itemType,
      quantity: quote.quantity,
      description: quote.description,
      id: quote.id,
    });

    return NextResponse.json({ id: quote.id, message: "Quote received" }, { status: 201 });
  } catch (error) {
    console.error("[quotes]", (error as Error).message);
    return NextResponse.json({ error: "Could not submit quote" }, { status: 500 });
  }
}
