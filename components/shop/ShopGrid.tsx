"use client";

import { useState } from "react";
import Link from "next/link";

import { Loader2 } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import type { ShopProduct } from "@/types/shop";

export function ShopGrid({
  initialProducts,
  initialPage,
  initialHasMore,
  query,
}: {
  initialProducts: ShopProduct[];
  initialPage: number;
  initialHasMore: boolean;
  query: string;
}) {
  const [products, setProducts] = useState(initialProducts);
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadMore() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/products?${query}&page=${page + 1}`, {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Could not load more products");
      const data = (await response.json()) as {
        items: ShopProduct[];
        page: number;
        hasMore: boolean;
      };
      setProducts((current) => [...current, ...data.items]);
      setPage(data.page);
      setHasMore(data.hasMore);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (products.length === 0) {
    return (
      <div className="rounded-chunk border border-dashed border-content/20 px-6 py-16 text-center">
        <p className="font-display text-2xl font-bold">Nothing matches. Yet.</p>
        <p className="mx-auto mt-2 max-w-sm text-sm text-content-muted">
          Try a different filter — or just tell us what you want made.
        </p>
        <Link href="/custom" className="btn-primary mt-6">
          Drop your idea
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            index={index}
            priority={index < 4}
          />
        ))}
        {loading &&
          Array.from({ length: 4 }).map((_, index) => (
            <div key={`skeleton-${index}`} className="animate-pulse">
              <div className="skeleton aspect-[4/5] rounded-chunk" />
              <div className="skeleton mt-3 h-4 w-3/4 rounded" />
              <div className="skeleton mt-2 h-3 w-1/3 rounded" />
            </div>
          ))}
      </div>

      {error && <p className="mt-6 text-center text-sm text-hotpink">{error}</p>}

      {hasMore && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="btn-outline !px-8 transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Loading
              </>
            ) : (
              "Load more"
            )}
          </button>
        </div>
      )}
    </div>
  );
}
