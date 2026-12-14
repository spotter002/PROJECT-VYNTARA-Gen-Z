import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { productUpdateSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const guard = await guardAdmin(request, ["ADMIN"]);
  if (guard.response) return guard.response;

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON");
  }

  const parsed = productUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid product");
  }

  const existing = await prisma.product.findUnique({
    where: { id: id },
    include: { variants: { include: { _count: { select: { orderItems: true } } } } },
  });
  if (!existing) return jsonError("Product not found", 404);

  const data = parsed.data;
  if (data.slug && data.slug !== existing.slug) {
    const clash = await prisma.product.findUnique({ where: { slug: data.slug } });
    if (clash) return jsonError("That slug is already used");
  }
  if (data.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) return jsonError("Category not found");
  }

  try {
    const variants = data.variants;
    const product = await prisma.$transaction(async (tx) => {
      const updated = await tx.product.update({
        where: { id: id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.slug !== undefined ? { slug: data.slug } : {}),
          ...(data.description !== undefined ? { description: data.description } : {}),
          ...(data.basePrice !== undefined ? { basePrice: data.basePrice } : {}),
          ...(data.compareAtPrice !== undefined
            ? { compareAtPrice: data.compareAtPrice ?? null }
            : {}),
          ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
          ...(data.images !== undefined ? { images: data.images } : {}),
          ...(data.altText !== undefined ? { altText: data.altText } : {}),
          ...(data.isCustomizable !== undefined ? { isCustomizable: data.isCustomizable } : {}),
          ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
          ...(data.isArchived !== undefined ? { isArchived: data.isArchived } : {}),
          ...(data.stockStatus !== undefined ? { stockStatus: data.stockStatus } : {}),
        },
      });

      if (variants) {
        const keepIds: string[] = [];
        for (const variant of variants) {
          if (variant.id) {
            const belongs = existing.variants.some((candidate) => candidate.id === variant.id);
            if (!belongs) continue;
            await tx.productVariant.update({
              where: { id: variant.id },
              data: {
                size: variant.size || null,
                color: variant.color || null,
                sku: variant.sku,
                price: variant.price ?? null,
                stock: variant.stock,
              },
            });
            keepIds.push(variant.id);
          } else {
            const created = await tx.productVariant.create({
              data: {
                productId: id,
                size: variant.size || null,
                color: variant.color || null,
                sku: variant.sku,
                price: variant.price ?? null,
                stock: variant.stock,
              },
            });
            keepIds.push(created.id);
          }
        }

        for (const variant of existing.variants) {
          if (keepIds.includes(variant.id)) continue;
          if (variant._count.orderItems > 0) {
            // Preserve historical order references: zero out instead of deleting.
            await tx.productVariant.update({ where: { id: variant.id }, data: { stock: 0 } });
          } else {
            await tx.productVariant.delete({ where: { id: variant.id } });
          }
        }
      }

      return tx.product.findUnique({
        where: { id: updated.id },
        include: { variants: true, category: true },
      });
    });

    await audit({
      userId: guard.session.userId,
      action: "product.update",
      entity: "Product",
      entityId: id,
      meta: { name: product?.name },
      ip: getClientIp(request),
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("[admin/products PATCH]", (error as Error).message);
    return jsonError("Could not update product", 500);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const guard = await guardAdmin(request, ["ADMIN"]);
  if (guard.response) return guard.response;

  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id: id },
    include: { _count: { select: { orderItems: true } } },
  });
  if (!product) return jsonError("Product not found", 404);

  try {
    if (product._count.orderItems > 0) {
      // Orders reference this product: archive instead of destroying history.
      await prisma.product.update({
        where: { id: id },
        data: { isArchived: true, isActive: false },
      });
      await audit({
        userId: guard.session.userId,
        action: "product.archive",
        entity: "Product",
        entityId: id,
        meta: { reason: "referenced by orders" },
        ip: getClientIp(request),
      });
      return NextResponse.json({ archived: true });
    }

    await prisma.product.delete({ where: { id: id } });
    await audit({
      userId: guard.session.userId,
      action: "product.delete",
      entity: "Product",
      entityId: id,
      meta: { name: product.name },
      ip: getClientIp(request),
    });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("[admin/products DELETE]", (error as Error).message);
    return jsonError("Could not delete product", 500);
  }
}
