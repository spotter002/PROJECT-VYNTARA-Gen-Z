import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  staticFeaturedProducts,
  staticListProducts,
  staticProductBySlug,
  staticRelatedProducts,
} from "@/lib/static-catalog";

export type ProductFilters = {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price-asc" | "price-desc" | "featured";
  page?: number;
  limit?: number;
  featured?: boolean;
};

const publicProduct = {
  category: true,
  variants: { orderBy: { stock: "desc" as const } },
};

type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof publicProduct }>;

export async function listProducts(filters: ProductFilters = {}) {
  try {
    return await listProductsFromDb(filters);
  } catch {
    // The deployed Worker cannot reach Postgres, so the catalog baked into the
    // bundle keeps the shop browsable.
    return staticListProducts(filters) as unknown as { items: ProductWithRelations[]; total: number; page: number; pages: number; hasMore: boolean };
  }
}

async function listProductsFromDb(filters: ProductFilters = {}) {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(48, Math.max(1, filters.limit ?? 12));

  let searchIds: string[] | undefined;
  if (filters.q && filters.q.trim().length >= 2) {
    const term = filters.q.trim().slice(0, 80);
    try {
      const rows = await prisma.$queryRaw<{ id: string }[]>(Prisma.sql`
        SELECT id FROM "Product"
        WHERE "isActive" = true AND "isArchived" = false
          AND to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(description, ''))
              @@ plainto_tsquery('simple', ${term})
        LIMIT 300
      `);
      searchIds = rows.map((row) => row.id);
    } catch {
      searchIds = undefined;
    }
  }

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    isArchived: false,
    ...(filters.featured ? { isFeatured: true } : {}),
    ...(filters.category ? { category: { slug: filters.category } } : {}),
    ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
      ? {
          basePrice: {
            ...(filters.minPrice !== undefined ? { gte: filters.minPrice } : {}),
            ...(filters.maxPrice !== undefined ? { lte: filters.maxPrice } : {}),
          },
        }
      : {}),
    ...(filters.q && filters.q.trim().length >= 2
      ? searchIds && searchIds.length > 0
        ? { id: { in: searchIds } }
        : searchIds
          ? { id: { in: [] } }
          : { OR: [{ name: { contains: filters.q, mode: "insensitive" } }] }
      : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    filters.sort === "price-asc"
      ? { basePrice: "asc" }
      : filters.sort === "price-desc"
        ? { basePrice: "desc" }
        : filters.sort === "featured"
          ? { isFeatured: "desc" }
          : { createdAt: "desc" };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: [orderBy, { createdAt: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
      include: publicProduct,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    hasMore: page * limit < total,
  };
}

export async function getProductBySlug(slug: string) {
  try {
    const product = await prisma.product.findFirst({
      where: { slug, isActive: true, isArchived: false },
      include: publicProduct,
    });
    if (product) return product;
  } catch {
    // fall through to the baked catalog
  }
  return staticProductBySlug(slug) as unknown as ProductWithRelations | null;
}

export async function getRelatedProducts(
  productId: string,
  categoryId: string,
  take = 4
) {
  try {
    const related = await prisma.product.findMany({
      where: {
        categoryId,
        id: { not: productId },
        isActive: true,
        isArchived: false,
      },
      take,
      include: publicProduct,
    });
    if (related.length) return related;
  } catch {
    // fall through to the baked catalog
  }
  return staticRelatedProducts(productId, categoryId, take) as unknown as ProductWithRelations[];
}

export async function getFeaturedProducts(take = 6) {
  try {
    const featured = await prisma.product.findMany({
      where: { isActive: true, isArchived: false, isFeatured: true },
      take,
      include: publicProduct,
      orderBy: { createdAt: "desc" },
    });
    if (featured.length) return featured;
  } catch {
    // fall through to the baked catalog
  }
  return staticFeaturedProducts(take) as unknown as ProductWithRelations[];
}

export type PublicProduct = Awaited<
  ReturnType<typeof listProducts>
>["items"][number];
