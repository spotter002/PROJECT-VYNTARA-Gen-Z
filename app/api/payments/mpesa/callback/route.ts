import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  isAllowedMpesaSource,
  parseCallback,
  resolvePaymentOutcome,
} from "@/lib/mpesa";
import { getClientIp } from "@/lib/security";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request) ?? "unknown";

  if (!isAllowedMpesaSource(ip)) {
    console.warn("[mpesa] callback from non-allowlisted IP", ip);
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Rejected" }, { status: 403 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Invalid JSON" }, { status: 400 });
  }

  let callback;
  try {
    callback = parseCallback(payload);
  } catch (error) {
    console.error("[mpesa] malformed callback:", (error as Error).message);
    // Acknowledge to stop Safaricom retries for payloads we can never process.
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }

  const payment = await prisma.payment.findFirst({
    where: {
      OR: [
        { checkoutRequestId: callback.checkoutRequestId },
        { merchantRequestId: callback.merchantRequestId },
      ],
    },
    include: { order: true },
  });

  if (!payment) {
    console.warn("[mpesa] unknown checkout id", callback.checkoutRequestId);
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }

  const outcome = resolvePaymentOutcome(payment, callback);

  if (outcome.status === "IGNORED") {
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Already processed" });
  }

  try {
    await prisma.$transaction(async (tx) => {
      // Conditional update keeps duplicate callbacks idempotent even under a race.
      const updated = await tx.payment.updateMany({
        where: { id: payment.id, status: "PENDING" },
        data: {
          status: outcome.status as "SUCCESS" | "FAILED" | "CANCELLED",
          mpesaReceipt: callback.receipt?.slice(0, 40) ?? null,
          rawCallback: payload as object,
          merchantRequestId: callback.merchantRequestId.slice(0, 120),
          checkoutRequestId: callback.checkoutRequestId.slice(0, 120),
        },
      });
      if (updated.count !== 1) return;

      if (outcome.status === "SUCCESS") {
        await tx.order.update({
          where: { id: payment.orderId },
          data: { status: "PAID" },
        });
      } else if (outcome.status === "FAILED" || outcome.status === "CANCELLED") {
        // Keep the order PENDING so the customer can retry payment.
        await tx.order.update({
          where: { id: payment.orderId, status: "PENDING" },
          data: { notes: `${payment.order.notes ?? ""}\nPayment ${outcome.status}: ${outcome.reason ?? ""}`.trim() },
        });
      }
    });

    await audit({
      action: `payment.${outcome.status.toLowerCase()}`,
      entity: "Payment",
      entityId: payment.id,
      meta: { orderNumber: payment.order.orderNumber, resultCode: callback.resultCode },
      ip,
    });
  } catch (error) {
    console.error("[mpesa] callback processing failed:", (error as Error).message);
    // Return non-zero so Safaricom retries.
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Retry" }, { status: 500 });
  }

  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
