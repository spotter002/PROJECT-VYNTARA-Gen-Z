import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { categorySchema } from "@/lib/validations";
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
  const parsed = categorySchema.partial().safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid category");

  try {
    const category = await prisma.category.update({
      where: { id: id },
      data: { ...parsed.data, image: parsed.data.image ?? undefined },
    });
    await audit({
      userId: guard.session.userId,
      action: "category.update",
      entity: "Category",
      entityId: id,
      ip: getClientIp(request),
    });
    return NextResponse.json({ category });
  } catch {
    return jsonError("Category not found", 404);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await guardAdmin(request, ["ADMIN"]);
  if (guard.response) return guard.response;

  const { id } = await params;

  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    return jsonError(`Move or delete the ${count} products in this category first`);
  }

  try {
    await prisma.category.delete({ where: { id: id } });
    await audit({
      userId: guard.session.userId,
      action: "category.delete",
      entity: "Category",
      entityId: id,
      ip: getClientIp(request),
    });
    return NextResponse.json({ deleted: true });
  } catch {
    return jsonError("Category not found", 404);
  }
}
