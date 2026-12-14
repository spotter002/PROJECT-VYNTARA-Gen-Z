"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Minus, Plus, Ruler, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { useCart } from "@/components/cart/CartProvider";
import { flyToCart } from "@/lib/fly-to-cart";
import { cn, formatKES } from "@/lib/utils";
import type { ShopProduct } from "@/types/shop";

export function ProductExperience({ product }: { product: ShopProduct }) {
  const { addItem } = useCart();
  const variants = product.variants;
  const initial = variants.find((variant) => variant.stock > 0) ?? variants[0] ?? null;

  const [selectedId, setSelectedId] = useState<string | null>(initial?.id ?? null);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const selected = variants.find((variant) => variant.id === selectedId) ?? null;
  const sizes = useMemo(
    () => [...new Set(variants.map((variant) => variant.size).filter(Boolean))] as string[],
    [variants]
  );
  const colors = useMemo(
    () => [...new Set(variants.map((variant) => variant.color).filter(Boolean))] as string[],
    [variants]
  );

  const price = selected?.price ?? product.basePrice;
  const soldOut =
    product.stockStatus === "OUT_OF_STOCK" || (selected ? selected.stock <= 0 : false);

  function chooseSize(size: string) {
    const next =
      variants.find(
        (variant) =>
          variant.size === size &&
          (selected?.color ? variant.color === selected.color : true) &&
          variant.stock > 0
      ) ??
      variants.find(
        (variant) =>
          variant.size === size &&
          (selected?.color ? variant.color === selected.color : true)
      ) ??
      variants.find((variant) => variant.size === size);
    if (next) setSelectedId(next.id);
  }

  function chooseColor(color: string) {
    const next =
      variants.find(
        (variant) =>
          variant.color === color &&
          (selected?.size ? variant.size === selected.size : true) &&
          variant.stock > 0
      ) ??
      variants.find(
        (variant) =>
          variant.color === color &&
          (selected?.size ? variant.size === selected.size : true)
      ) ??
      variants.find((variant) => variant.color === color);
    if (next) setSelectedId(next.id);
    const colorIndex = colors.indexOf(color);
    if (colorIndex >= 0 && product.images.length > 1) {
      setActiveImage(colorIndex % product.images.length);
    }
  }

  function add(openDrawer: boolean) {
    if (soldOut) {
      toast.error("That variant is sold out — try another or request a custom run.");
      return;
    }
    addItem(
      {
        productId: product.id,
        variantId: selected?.id ?? null,
        slug: product.slug,
        name: product.name,
        price,
        image: product.images[activeImage] ?? product.images[0],
        size: selected?.size ?? null,
        color: selected?.color ?? null,
      },
      qty,
      openDrawer
    );
    const source = document.querySelector<HTMLElement>("[data-product-image]");
    flyToCart(source, product.images[activeImage] ?? product.images[0]);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
    toast.success(`${product.name} added to bag`);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
      <ProductGallery
        images={product.images}
        alt={product.altText || product.name}
        activeIndex={activeImage}
        onIndexChange={setActiveImage}
      />

      <div className="lg:sticky lg:top-28 lg:self-start">
        <p className="label-mono text-hotpink">
          <Link href={`/shop?category=${product.category.slug}`} className="hover:text-lime">
            {product.category.name}
          </Link>
        </p>
        <h1 className="display mt-2 text-4xl sm:text-5xl">{product.name}</h1>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <p className="font-mono text-2xl font-bold">{formatKES(price)}</p>
          {product.compareAtPrice && product.compareAtPrice > price && (
            <p className="font-mono text-sm text-content-muted line-through">
              {formatKES(product.compareAtPrice)}
            </p>
          )}
          {selected && selected.stock > 0 && selected.stock <= 5 && (
            <span className="sticker rotate-2">Only {selected.stock} left</span>
          )}
        </div>

        <p className="mt-5 text-sm leading-relaxed text-content-muted">
          {product.description ?? "Pressed to order in Nairobi."}
        </p>

        {sizes.length > 0 && (
          <fieldset className="mt-6">
            <legend className="field-label">Size</legend>
            <div className="flex flex-wrap gap-2">
              {sizes.map((size) => {
                const available = variants.some(
                  (variant) =>
                    variant.size === size &&
                    (selected?.color ? variant.color === selected.color : true) &&
                    variant.stock > 0
                );
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => chooseSize(size)}
                    aria-pressed={selected?.size === size}
                    className={cn(
                      "relative min-w-12 rounded-xl border px-4 py-2.5 font-mono text-xs uppercase tracking-wider transition",
                      selected?.size === size
                        ? "border-lime bg-lime text-ink"
                        : "border-content/20 hover:border-lime",
                      !available && "opacity-40"
                    )}
                  >
                    {size}
                    {!available && <span className="sr-only"> (out of stock)</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {colors.length > 0 && (
          <fieldset className="mt-5">
            <legend className="field-label">Colour</legend>
            <div className="flex flex-wrap gap-2">
              {colors.map((color) => {
                const available = variants.some(
                  (variant) =>
                    variant.color === color &&
                    (selected?.size ? variant.size === selected.size : true) &&
                    variant.stock > 0
                );
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => chooseColor(color)}
                    aria-pressed={selected?.color === color}
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-3 py-2 font-mono text-[10px] uppercase tracking-wider transition",
                      selected?.color === color
                        ? "border-lime text-lime"
                        : "border-content/20 hover:border-lime",
                      !available && "opacity-40"
                    )}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-content/30"
                      style={{
                        background:
                          color.toLowerCase() === "paper"
                            ? "#F5F3EE"
                            : color.toLowerCase() === "lime"
                              ? "#C6FF3D"
                              : color.toLowerCase() === "violet"
                                ? "#7B5CFF"
                                : color.toLowerCase() === "navy"
                                  ? "#1B2A4A"
                                  : color.toLowerCase() === "pink"
                                    ? "#FF3D9A"
                                    : "#111111",
                      }}
                    />
                    {color}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-full border border-content/20">
            <button
              type="button"
              onClick={() => setQty((value) => Math.max(1, value - 1))}
              aria-label="Decrease quantity"
              className="p-3 hover:text-lime"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center font-mono text-sm" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((value) => Math.min(99, value + 1))}
              aria-label="Increase quantity"
              className="p-3 hover:text-lime"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => add(true)}
            disabled={soldOut}
            className={cn(
              "btn-primary min-w-[190px] flex-1 !py-4",
              justAdded && "!bg-lime"
            )}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" /> In the bag
              </>
            ) : soldOut ? (
              "Sold out"
            ) : (
              <>Add to cart — {formatKES(price * qty)}</>
            )}
          </button>
        </div>

        <div className="mt-6 grid gap-2 text-xs text-content-muted">
          <p className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-lime" /> Free Nairobi delivery over KES 5,000 · pickup available
          </p>
          <p className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-lime" /> Custom sizing and names on request
          </p>
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-lime" /> Mockup approved before we press
          </p>
        </div>

        {product.isCustomizable && (
          <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-content/15 bg-surface-soft p-4">
            <div>
              <p className="font-display text-sm font-bold">Want it custom?</p>
              <p className="text-xs text-content-muted">Names, logos, your own art.</p>
            </div>
            <Link
              href={`/custom?item=${encodeURIComponent(product.name)}&service=Merch`}
              className="flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-lime hover:underline"
            >
              Quote <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-[75] border-t border-content/15 bg-surface/95 p-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-bold">{product.name}</p>
            <p className="font-mono text-xs text-content-muted">{formatKES(price)}</p>
          </div>
          <button
            type="button"
            onClick={() => add(true)}
            disabled={soldOut}
            className="btn-primary flex-1 !py-3"
          >
            {soldOut ? "Sold out" : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
