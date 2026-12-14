import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await guardAdmin(request);
  if (guard.response) return guard.response;

  const { id } = await params;

  let body: { isRead?: boolean };
  try {
    body = (await request.json()) as { isRead?: boolean };
  } catch {
    return jsonError("Invalid JSON");
  }

  try {
    const message = await prisma.contactMessage.update({
      where: { id: id },
      data: { isRead: body.isRead ?? true },
    });
    await audit({
      userId: guard.session.userId,
      action: "message.read",
      entity: "ContactMessage",
      entityId: message.id,
      ip: getClientIp(request),
    });
    return NextResponse.json({ message });
  } catch {
    return jsonError("Message not found", 404);
  }
}
