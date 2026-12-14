import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { testimonialSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await guardAdmin(request, ["ADMIN"]);
  if (guard.response) return guard.response;

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON");
  }
  const parsed = testimonialSchema.partial().safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid testimonial");

  try {
    const testimonial = await prisma.testimonial.update({
      where: { id: id },
      data: parsed.data,
    });
    await audit({
      userId: guard.session.userId,
      action: "testimonial.update",
      entity: "Testimonial",
      entityId: id,
      ip: getClientIp(request),
    });
    return NextResponse.json({ testimonial });
  } catch {
    return jsonError("Testimonial not found", 404);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await guardAdmin(request, ["ADMIN"]);
  if (guard.response) return guard.response;

  const { id } = await params;

  try {
    await prisma.testimonial.delete({ where: { id: id } });
    await audit({
      userId: guard.session.userId,
      action: "testimonial.delete",
      entity: "Testimonial",
      entityId: id,
      ip: getClientIp(request),
    });
    return NextResponse.json({ deleted: true });
  } catch {
    return jsonError("Testimonial not found", 404);
  }
}
