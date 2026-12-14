import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";
import { slugify } from "@/lib/utils";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await guardAdmin(request, ["ADMIN"]);
  if (guard.response) return guard.response;

  const { id } = await params;

  const source = await prisma.product.findUnique({
    where: { id: id },
    include: { variants: true },
  });
  if (!source) return jsonError("Product not found", 404);

  const suffix = Math.random().toString(36).slice(2, 6);
  const slug = `${source.slug.slice(0, 70)}-copy-${suffix}`;

  const copy = await prisma.product.create({
    data: {
      name: `${source.name} (copy)`,
      slug,
      description: source.description,
      basePrice: source.basePrice,
      compareAtPrice: source.compareAtPrice,
      categoryId: source.categoryId,
      images: source.images,
      altText: source.altText,
      isCustomizable: source.isCustomizable,
      isFeatured: false,
      isActive: false,
      stockStatus: source.stockStatus,
      variants: {
        create: source.variants.map((variant) => ({
          size: variant.size,
          color: variant.color,
          price: variant.price,
          stock: variant.stock,
          sku: `${variant.sku}-${suffix}`.slice(0, 80),
        })),
      },
    },
    include: { variants: true, category: true },
  });

  await audit({
    userId: guard.session.userId,
    action: "product.duplicate",
    entity: "Product",
    entityId: copy.id,
    meta: { source: source.id },
    ip: getClientIp(request),
  });

  return NextResponse.json({ product: copy }, { status: 201 });
}
