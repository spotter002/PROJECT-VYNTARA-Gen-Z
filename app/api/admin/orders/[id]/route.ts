import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { orderStatusSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";
import { sendOrderStatusUpdate } from "@/lib/email";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await guardAdmin(request);
  if (guard.response) return guard.response;

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON");
  }
  const parsed = orderStatusSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid status");

  const existing = await prisma.order.findUnique({ where: { id: id } });
  if (!existing) return jsonError("Order not found", 404);

  const order = await prisma.order.update({
    where: { id: id },
    data: {
      status: parsed.data.status,
      ...(parsed.data.note
        ? { notes: `${existing.notes ?? ""}\n${parsed.data.note}`.trim() }
        : {}),
    },
  });

  void sendOrderStatusUpdate({
    orderNumber: order.orderNumber,
    guestEmail: order.guestEmail,
    customerName: order.customerName,
    status: order.status,
  });

  await audit({
    userId: guard.session.userId,
    action: "order.status",
    entity: "Order",
    entityId: order.id,
    meta: { from: existing.status, to: order.status },
    ip: getClientIp(request),
  });

  return NextResponse.json({ order });
}
