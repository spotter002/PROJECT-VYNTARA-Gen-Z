import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { rateLimitKey, rateLimit } from "@/lib/rate-limit";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const limit = await rateLimit(rateLimitKey("mpesa-status", request), 60, 60_000);
  if (!limit.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get("order")?.slice(0, 40);
  if (!orderNumber) {
    return NextResponse.json({ error: "Missing order" }, { status: 400 });
  }

  const payment = await prisma.payment.findFirst({
    where: { order: { orderNumber } },
    orderBy: { createdAt: "desc" },
  });
  if (!payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  // Development-only: auto-approve a simulated STK push on the first poll so
  // the full checkout flow is testable without Safaricom credentials.
  if (
    env.NODE_ENV !== "production" &&
    payment.status === "PENDING" &&
    payment.checkoutRequestId?.startsWith("SIM-CO-")
  ) {
    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: { status: "SUCCESS", mpesaReceipt: `SIM${Date.now().toString(36).toUpperCase()}` },
      }),
      prisma.order.update({ where: { id: payment.orderId }, data: { status: "PAID" } }),
    ]);
    return NextResponse.json({ status: "SUCCESS", simulated: true });
  }

  return NextResponse.json({ status: payment.status, provider: payment.provider });
}
