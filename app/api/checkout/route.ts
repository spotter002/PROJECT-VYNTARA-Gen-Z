import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validations";
import { createOrder, OrderError } from "@/lib/orders";
import { startPayment } from "@/lib/payments";
import { prisma } from "@/lib/db";
import { rateLimit, rateLimitKey } from "@/lib/rate-limit";
import {
  getClientIp,
  isSameOrigin,
  passesHoneypot,
  sameOriginError,
  verifyCaptcha,
} from "@/lib/security";
import { sendOrderConfirmation, sendOwnerNewOrder } from "@/lib/email";
import { env } from "@/lib/env";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return sameOriginError();

  const ip = getClientIp(request);
  const limit = await rateLimit(rateLimitKey("checkout", request), 8, 60_000);
  if (!limit.success) {
    return NextResponse.json(
      { error: "Too many checkout attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first?.message ?? "Check your details and try again." },
      { status: 400 }
    );
  }

  if (!passesHoneypot(parsed.data.honeypot)) {
    return NextResponse.json({ error: "Rejected" }, { status: 400 });
  }

  const captchaOk = await verifyCaptcha(parsed.data.captchaToken, ip);
  if (!captchaOk) {
    return NextResponse.json({ error: "Captcha verification failed" }, { status: 400 });
  }

  try {
    const order = await createOrder(parsed.data);
    const payment = order.payments[0];

    const intent = await startPayment({
      provider: parsed.data.paymentProvider,
      orderNumber: order.orderNumber,
      amount: order.total,
      email: parsed.data.email,
      phone: parsed.data.phone,
      callbackUrl:
        env.PAYSTACK_CALLBACK_URL ?? `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success`,
    });

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        checkoutRequestId: intent.checkoutRequestId?.slice(0, 120) ?? undefined,
        reference: intent.reference.slice(0, 120),
      },
    });

    // Fire-and-forget notifications; failures are logged, never block payment.
    void sendOrderConfirmation({
      orderNumber: order.orderNumber,
      guestEmail: order.guestEmail,
      total: order.total,
      customerName: order.customerName,
      items: order.items,
    });
    void sendOwnerNewOrder({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      guestPhone: order.guestPhone,
      total: order.total,
      deliveryMethod: order.deliveryMethod,
      items: order.items,
    });

    return NextResponse.json({
      orderNumber: order.orderNumber,
      provider: intent.provider,
      redirectUrl: intent.redirectUrl,
      simulated: intent.simulated,
      total: order.total,
      message: intent.message,
    });
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[checkout]", (error as Error).message);
    return NextResponse.json(
      { error: "Checkout could not be completed. No money was taken." },
      { status: 500 }
    );
  }
}
