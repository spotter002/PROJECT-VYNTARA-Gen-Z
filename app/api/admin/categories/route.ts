import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { categorySchema } from "@/lib/validations";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";

export async function GET(request: Request) {
  const guard = await guardAdmin(request);
  if (guard.response) return guard.response;
  const categories = await prisma.category.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const guard = await guardAdmin(request, ["ADMIN"]);
  if (guard.response) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON");
  }
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid category");

  const clash = await prisma.category.findUnique({ where: { slug: parsed.data.slug } });
  if (clash) return jsonError("That slug already exists");

  const category = await prisma.category.create({
    data: { ...parsed.data, image: parsed.data.image ?? null },
  });
  await audit({
    userId: guard.session.userId,
    action: "category.create",
    entity: "Category",
    entityId: category.id,
    meta: { name: category.name },
    ip: getClientIp(request),
  });
  return NextResponse.json({ category }, { status: 201 });
}
