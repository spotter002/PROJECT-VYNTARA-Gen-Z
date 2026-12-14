import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { portfolioSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";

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
  const parsed = portfolioSchema.partial().safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid sample");

  try {
    const item = await prisma.portfolioItem.update({
      where: { id: id },
      data: parsed.data,
    });
    await audit({
      userId: guard.session.userId,
      action: "portfolio.update",
      entity: "PortfolioItem",
      entityId: id,
      ip: getClientIp(request),
    });
    return NextResponse.json({ item });
  } catch {
    return jsonError("Sample not found", 404);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await guardAdmin(request);
  if (guard.response) return guard.response;

  const { id } = await params;

  try {
    await prisma.portfolioItem.delete({ where: { id: id } });
    await audit({
      userId: guard.session.userId,
      action: "portfolio.delete",
      entity: "PortfolioItem",
      entityId: id,
      ip: getClientIp(request),
    });
    return NextResponse.json({ deleted: true });
  } catch {
    return jsonError("Sample not found", 404);
  }
}
