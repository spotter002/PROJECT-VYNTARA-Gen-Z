import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { productSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";
import { formatKES } from "@/lib/utils";

export async function GET(request: Request) {
  const guard = await guardAdmin(request);
  if (guard.response) return guard.response;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const products = await prisma.product.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { slug: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: { category: true, variants: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return NextResponse.json({ products });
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

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid product");
  }
  const data = parsed.data;

  const [category, existing] = await Promise.all([
    prisma.category.findUnique({ where: { id: data.categoryId } }),
    prisma.product.findUnique({ where: { slug: data.slug } }),
  ]);
  if (!category) return jsonError("Category not found");
  if (existing) return jsonError("That slug is already used");

  try {
    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        basePrice: data.basePrice,
        compareAtPrice: data.compareAtPrice ?? null,
        categoryId: data.categoryId,
        images: data.images,
        altText: data.altText,
        isCustomizable: data.isCustomizable,
        isFeatured: data.isFeatured,
        isActive: data.isActive,
        stockStatus: data.stockStatus,
        variants: {
          create: data.variants.map((variant) => ({
            size: variant.size || null,
            color: variant.color || null,
            sku: variant.sku,
            price: variant.price ?? null,
            stock: variant.stock,
          })),
        },
      },
      include: { variants: true, category: true },
    });

    await audit({
      userId: guard.session.userId,
      action: "product.create",
      entity: "Product",
      entityId: product.id,
      meta: { name: product.name, price: formatKES(product.basePrice) },
      ip: getClientIp(request),
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("[admin/products POST]", (error as Error).message);
    return jsonError("Could not create product", 500);
  }
}

export type AdminProduct = Prisma.ProductGetPayload<{
  include: { category: true; variants: true };
}>;
