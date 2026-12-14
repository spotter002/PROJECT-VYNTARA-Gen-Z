import { NextResponse } from "next/server";
import { listProducts } from "@/lib/products";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const sortParam = searchParams.get("sort");
    const sort =
      sortParam === "price-asc" || sortParam === "price-desc" || sortParam === "featured"
        ? sortParam
        : "newest";

    const result = await listProducts({
      q: searchParams.get("q")?.slice(0, 80) ?? undefined,
      category: searchParams.get("category")?.slice(0, 60) ?? undefined,
      minPrice: searchParams.get("min") ? Number(searchParams.get("min")) : undefined,
      maxPrice: searchParams.get("max") ? Number(searchParams.get("max")) : undefined,
      sort,
      page,
      limit: Math.min(24, Number(searchParams.get("limit")) || 12),
    });

    return NextResponse.json(
      {
        items: result.items.map((product) => ({
          id: product.id,
          name: product.name,
          slug: product.slug,
          basePrice: product.basePrice,
          compareAtPrice: product.compareAtPrice,
          images: product.images,
          altText: product.altText,
          isFeatured: product.isFeatured,
          isCustomizable: product.isCustomizable,
          stockStatus: product.stockStatus,
          category: { name: product.category.name, slug: product.category.slug },
          variants: product.variants.map((variant) => ({
            id: variant.id,
            size: variant.size,
            color: variant.color,
            price: variant.price,
            stock: variant.stock,
          })),
        })),
        total: result.total,
        page: result.page,
        pages: result.pages,
        hasMore: result.hasMore,
      },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
    );
  } catch (error) {
    console.error("[api/products]", (error as Error).message);
    return NextResponse.json({ error: "Could not load products" }, { status: 500 });
  }
}
