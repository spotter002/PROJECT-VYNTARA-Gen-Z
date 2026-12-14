"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/CartProvider";
import { flyToCart } from "@/lib/fly-to-cart";
import { BLUR_DATA_URL, cn, formatKES } from "@/lib/utils";
import type { ShopProduct } from "@/types/shop";

const WISHLIST_KEY = "vyntara:wishlist";

export function ProductCard({
  product,
  index = 0,
  priority = false,
}: {
  product: ShopProduct;
  index?: number;
  priority?: boolean;
}) {
  const { addItem } = useCart();
  const imageRef = useRef<HTMLDivElement>(null);
  const [wished, setWished] = useState(false);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]") as string[];
      setWished(saved.includes(product.id));
    } catch {
      setWished(false);
    }
  }, [product.id]);

  function toggleWishlist() {
    setWished((current) => {
      const next = !current;
      try {
        const saved = new Set(
          JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]") as string[]
        );
        if (next) saved.add(product.id);
        else saved.delete(product.id);
        localStorage.setItem(WISHLIST_KEY, JSON.stringify([...saved]));
      } catch {
        // storage blocked — visual state still toggles
      }
      if (next) setBurst((value) => value + 1);
      return next;
    });
  }

  function quickAdd() {
    const variant = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
    if (product.stockStatus === "OUT_OF_STOCK" || (product.variants.length && !variant)) {
      toast.error("This one is sold out — request a custom run instead.");
      return;
    }
    addItem(
      {
        productId: product.id,
        variantId: variant?.id ?? null,
        slug: product.slug,
        name: product.name,
        price: variant?.price ?? product.basePrice,
        image: product.images[0],
        size: variant?.size ?? null,
        color: variant?.color ?? null,
      },
      1,
      true
    );
    flyToCart(imageRef.current, product.images[0]);
    toast.success(`${product.name} added`, {
      description: variant?.size ? `Size ${variant.size}` : "One size",
    });
  }

  const secondary = product.images[1] ?? product.images[0];

  return (
    <article
      className="group relative cv-auto"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-chunk border border-content/15 bg-surface-soft">
        <Link
          href={`/shop/${product.slug}`}
          className="block h-full w-full"
          aria-label={`View ${product.name}`}
          data-cursor="view"
        >
          <div ref={imageRef} className="relative h-full w-full">
            <Image
              src={product.images[0]}
              alt={product.altText || product.name}
              fill
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className="object-cover transition-all duration-300 group-hover:scale-[1.05] group-hover:opacity-0"
            />
            <Image
              src={secondary}
              alt={`${product.name} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, 25vw"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          </div>
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between">
          <div className="flex flex-col gap-1.5">
            {product.isFeatured && <span className="sticker -rotate-3">Drop</span>}
            {product.isCustomizable && (
              <span className="rounded-full border border-paper/30 bg-ink/70 px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-paper backdrop-blur">
                Customisable
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={toggleWishlist}
            aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            aria-pressed={wished}
            className={cn(
              "pointer-events-auto relative grid h-9 w-9 place-items-center rounded-full border border-paper/20 bg-ink/60 text-paper backdrop-blur transition hover:bg-hotpink hover:text-ink",
              wished && "bg-hotpink text-ink"
            )}
          >
            <Heart className={cn("h-4 w-4", wished && "fill-current")} />
            {burst > 0 && (
              <motion.span
                key={burst}
                initial={{ scale: 0.6, opacity: 0.9 }}
                animate={{ scale: 2.2, opacity: 0 }}
                transition={{ duration: 0.55 }}
                className="absolute inset-0 rounded-full border-2 border-hotpink"
              />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={quickAdd}
          className="absolute inset-x-3 bottom-3 flex translate-y-0 items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-lime py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink opacity-100 shadow-hard-sm transition-all duration-300 hover:bg-hotpink sm:translate-y-[140%] sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100"
        >
          <Plus className="h-3.5 w-3.5" /> Quick add
        </button>
      </div>

      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link href={`/shop/${product.slug}`} className="block">
            <h3 className="line-clamp-2 font-display text-[13px] font-bold leading-snug transition-colors hover:text-lime sm:text-base">
              {product.name}
            </h3>
          </Link>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-content-muted">
            {product.category.name}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-mono text-xs font-bold">{formatKES(product.basePrice)}</p>
          {product.compareAtPrice && (
            <p className="font-mono text-[10px] text-content-muted line-through">
              {formatKES(product.compareAtPrice)}
            </p>
          )}
        </div>
      </div>
          </article>
  );
}
