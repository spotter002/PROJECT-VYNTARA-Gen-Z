import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPaystackSignature } from "@/lib/paystack";

export const dynamic = "force-dynamic";

type PaystackEvent = {
  event?: string;
  data?: {
    reference?: string;
    status?: string;
    amount?: number;
    currency?: string;
  };
};

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyPaystackSignature(raw, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: PaystackEvent;
  try {
    event = JSON.parse(raw) as PaystackEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (event.event !== "charge.success" || !event.data?.reference) {
    return NextResponse.json({ received: true });
  }

  const payment = await prisma.payment.findFirst({
    where: { reference: event.data.reference, provider: "CARD" },
    include: { order: true },
  });
  if (!payment) return NextResponse.json({ received: true });

  const paid = Number(event.data.amount ?? 0) / 100;
  if (paid < payment.amount) {
    console.warn("[paystack] amount mismatch", paid, payment.amount);
    return NextResponse.json({ received: true });
  }

  await prisma.$transaction(async (tx) => {
    const updated = await tx.payment.updateMany({
      where: { id: payment.id, status: "PENDING" },
      data: {
        status: "SUCCESS",
        rawCallback: event as object,
        reference: event.data!.reference!.slice(0, 120),
      },
    });
    if (updated.count === 1) {
      await tx.order.update({
        where: { id: payment.orderId },
        data: { status: "PAID" },
      });
    }
  });

  return NextResponse.json({ received: true });
}
