/**
 * Static copy of the shop catalog.
 *
 * `prisma/catalog-static.json` is baked from the database by
 * `scripts/dump-static-catalog.ts`. The storefront reads through here when the
 * database cannot be reached (the deployed Worker has no Postgres), so listings
 * and product pages keep working with the same data the site was seeded with.
 */
import type { ProductFilters } from "@/lib/products";
import data from "@/prisma/catalog-static.json";

type StaticProduct = (typeof data.products)[number];
type StaticCategory = (typeof data.categories)[number];

const products = data.products as StaticProduct[];
const categories = data.categories as StaticCategory[];

export const staticCategories = categories;

export function staticSlugs() {
  return products.map((product) => ({ slug: product.slug }));
}

export function staticProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug) ?? null;
}

export function staticCategoriesForFilters() {
  return categories.map(({ id, name, slug }) => ({ id, name, slug }));
}

export function staticFeaturedProducts(take = 6) {
  const featured = products.filter((product) => product.isFeatured);
  return (featured.length ? featured : products).slice(0, take);
}

export function staticRelatedProducts(productId: string, categoryId: string, take = 4) {
  return products.filter((product) => product.categoryId === categoryId && product.id !== productId).slice(0, take);
}

export function staticListProducts(filters: ProductFilters = {}) {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(48, Math.max(1, filters.limit ?? 12));
  const term = filters.q?.trim().toLowerCase() ?? "";

  let list = products.filter((product) => product.isActive && !product.isArchived);
  if (filters.featured) list = list.filter((product) => product.isFeatured);
  if (filters.category) list = list.filter((product) => product.category?.slug === filters.category);
  if (filters.minPrice !== undefined) list = list.filter((product) => product.basePrice >= filters.minPrice!);
  if (filters.maxPrice !== undefined) list = list.filter((product) => product.basePrice <= filters.maxPrice!);
  if (term.length >= 2) {
    list = list.filter(
      (product) =>
        product.name.toLowerCase().includes(term) || product.description.toLowerCase().includes(term)
    );
  }

  const sorted = [...list];
  if (filters.sort === "price-asc") sorted.sort((a, b) => a.basePrice - b.basePrice);
  else if (filters.sort === "price-desc") sorted.sort((a, b) => b.basePrice - a.basePrice);
  else if (filters.sort === "featured") sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  else sorted.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  const total = sorted.length;
  const items = sorted.slice((page - 1) * limit, page * limit);
  return {
    items,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    hasMore: page * limit < total,
  };
}
