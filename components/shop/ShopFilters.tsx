"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";

const PRICE_RANGES = [
  { label: "Under 1k", min: 0, max: 999 },
  { label: "1k – 2.5k", min: 1000, max: 2500 },
  { label: "2.5k – 5k", min: 2501, max: 5000 },
  { label: "5k+", min: 5001, max: undefined },
];

type Category = { id: string; name: string; slug: string };

export function ShopFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(params.get("q") ?? "");

  useEffect(() => {
    setQuery(params.get("q") ?? "");
  }, [params]);

  function update(next: Record<string, string | undefined>) {
    const search = new URLSearchParams(params.toString());
    Object.entries(next).forEach(([key, value]) => {
      if (!value) search.delete(key);
      else search.set(key, value);
    });
    search.delete("page");
    router.push(`${pathname}?${search.toString()}`, { scroll: false });
  }

  const activeCategory = params.get("category") ?? "";
  const activeSort = params.get("sort") ?? "newest";
  const activeMin = params.get("min") ?? "";
  const activeMax = params.get("max") ?? "";
  const activeCount = [activeCategory, activeMin, activeMax, params.get("q")].filter(Boolean).length;

  async function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    update({ q: query.trim() || undefined });
  }

  return (
    <div className="relative z-30 -mx-5 mb-8 border-y border-content/10 bg-surface/85 px-5 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2">
        <form onSubmit={submitSearch} className="relative flex-1 basis-[220px]">
          <label htmlFor="shop-search" className="sr-only">
            Search products
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
          <input
            id="shop-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search prints, jerseys, mugs…"
            className="field !rounded-full !py-2.5 !pl-10 !pr-9 text-xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                update({ q: undefined });
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted hover:text-content"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className={cn("chip gap-2 !py-2.5", (open || activeCount > 0) && "border-lime text-lime")}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filter{activeCount > 0 ? ` (${activeCount})` : ""}
        </button>

        <select
          value={activeSort}
          onChange={(event) => update({ sort: event.target.value })}
          aria-label="Sort products"
          className="rounded-full border border-content/15 bg-surface-soft px-3 py-2.5 font-mono text-[10px] uppercase tracking-wider text-content outline-none focus:border-lime"
        >
          <option value="newest">Newest</option>
          <option value="featured">Featured</option>
          <option value="price-asc">Price ↑</option>
          <option value="price-desc">Price ↓</option>
        </select>
      </div>

      {open && (
        <div className="mx-auto mt-3 max-w-7xl space-y-3 border-t border-content/10 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="label-mono mr-1 text-content-muted">Category</span>
            <button
              type="button"
              onClick={() => update({ category: undefined })}
              className={cn("chip", !activeCategory && "chip-active")}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => update({ category: category.slug })}
                className={cn("chip", activeCategory === category.slug && "chip-active")}
              >
                {category.name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="label-mono mr-1 text-content-muted">Price</span>
            {PRICE_RANGES.map((range) => {
              const active =
                activeMin === String(range.min) &&
                activeMax === (range.max ? String(range.max) : "");
              return (
                <button
                  key={range.label}
                  type="button"
                  onClick={() =>
                    update({
                      min: active ? undefined : String(range.min),
                      max: active ? undefined : range.max ? String(range.max) : undefined,
                    })
                  }
                  className={cn("chip", active && "chip-active")}
                >
                  {range.label}
                </button>
              );
            })}
            {activeCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  router.push(pathname, { scroll: false })
                }
                className="ml-auto font-mono text-[10px] uppercase tracking-wider text-hotpink hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
