import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { portfolioSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";

export async function POST(request: Request) {
  const guard = await guardAdmin(request);
  if (guard.response) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON");
  }
  const parsed = portfolioSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid sample");

  const item = await prisma.portfolioItem.create({ data: parsed.data });
  await audit({
    userId: guard.session.userId,
    action: "portfolio.create",
    entity: "PortfolioItem",
    entityId: item.id,
    ip: getClientIp(request),
  });
  return NextResponse.json({ item }, { status: 201 });
}
