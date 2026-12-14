import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { testimonialSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";

export async function POST(request: Request) {
  const guard = await guardAdmin(request, ["ADMIN"]);
  if (guard.response) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON");
  }
  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid testimonial");

  const testimonial = await prisma.testimonial.create({ data: parsed.data });
  await audit({
    userId: guard.session.userId,
    action: "testimonial.create",
    entity: "Testimonial",
    entityId: testimonial.id,
    ip: getClientIp(request),
  });
  return NextResponse.json({ testimonial }, { status: 201 });
}
