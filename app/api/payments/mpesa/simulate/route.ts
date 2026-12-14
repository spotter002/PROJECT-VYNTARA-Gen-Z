import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { isSameOrigin } from "@/lib/security";

export async function POST(request: Request) {
  if (env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  let body: { orderNumber?: string };
  try {
    body = (await request.json()) as { orderNumber?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.orderNumber) {
    return NextResponse.json({ error: "Missing order" }, { status: 400 });
  }

  const payment = await prisma.payment.findFirst({
    where: {
      order: { orderNumber: body.orderNumber },
      provider: "MPESA",
      status: "PENDING",
    },
  });
  if (!payment) {
    return NextResponse.json({ error: "No pending payment" }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: { status: "SUCCESS", mpesaReceipt: `SIM${Date.now().toString(36).toUpperCase()}` },
    }),
    prisma.order.update({ where: { id: payment.orderId }, data: { status: "PAID" } }),
  ]);

  return NextResponse.json({ status: "SUCCESS" });
}
