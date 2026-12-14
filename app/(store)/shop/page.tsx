import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { listProducts } from "@/lib/products";
import { ShopFilters } from "@/components/shop/ShopFilters";
import { staticCategoriesForFilters } from "@/lib/static-catalog";
import { ShopGrid } from "@/components/shop/ShopGrid";
import { Squiggle } from "@/components/ui/Doodles";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Shop printed tees, hoodies, jerseys, mugs, caps, totes, stickers and custom sneakers from Vyntara Nairobi.",
  alternates: { canonical: "/shop" },
};

export const revalidate = 60;

type SearchParams = {
  q?: string;
  category?: string;
  min?: string;
  max?: string;
  sort?: string;
  page?: string;
};

function parseNumber(value?: string) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const sort =
    sp.sort === "price-asc" ||
    sp.sort === "price-desc" ||
    sp.sort === "featured"
      ? sp.sort
      : "newest";

  const page = Math.max(1, Number(sp.page) || 1);
  const filters = {
    q: sp.q?.slice(0, 80),
    category: sp.category?.slice(0, 60),
    minPrice: parseNumber(sp.min),
    maxPrice: parseNumber(sp.max),
    sort: sort as "newest" | "price-asc" | "price-desc" | "featured",
    page,
    limit: 12,
  };

  const [result, categories] = await Promise.all([
    listProducts(filters).catch(() => ({
      items: [],
      total: 0,
      page: 1,
      pages: 1,
      hasMore: false,
    })),
    prisma.category
      .findMany({ orderBy: { order: "asc" }, select: { id: true, name: true, slug: true } })
      .catch(() => staticCategoriesForFilters()),
  ]);

  const query = new URLSearchParams();
  if (sp.q) query.set("q", sp.q);
  if (sp.category) query.set("category", sp.category);
  if (sp.min) query.set("min", sp.min);
  if (sp.max) query.set("max", sp.max);
  if (sort !== "newest") query.set("sort", sort);

  const heading = sp.q
    ? `Results for “${sp.q}”`
    : sp.category
      ? categories.find((category) => category.slug === sp.category)?.name ??
        "Shop"
      : "The whole rack.";

  return (
    <div className="container-x pb-20">
      <header className="flex flex-col gap-4 py-8 sm:py-12">
        <div>
          <p className="label-mono text-hotpink">Shop</p>
          <h1 className="display mt-2 text-5xl sm:text-7xl">{heading}</h1>
        </div>
        <div className="flex items-center gap-3 text-content-muted">
          <Squiggle className="h-5 w-20 text-lime" />
          <p className="text-sm">
            {result.total} {result.total === 1 ? "piece" : "pieces"} ready to press.
          </p>
        </div>
      </header>

      <ShopFilters categories={categories} />

      <ShopGrid
        key={query.toString()}
        initialProducts={result.items}
        initialPage={result.page}
        initialHasMore={result.hasMore}
        query={query.toString()}
      />
    </div>
  );
}
