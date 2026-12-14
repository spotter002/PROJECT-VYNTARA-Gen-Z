"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { formatKES } from "@/lib/utils";

const FREE_DELIVERY = 5000;

export function CartDrawer() {
  const { items, isOpen, closeCart, count, subtotal, setQty, removeItem } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [isOpen, closeCart]);

  const remaining = Math.max(0, FREE_DELIVERY - subtotal);
  const progress = Math.min(100, (subtotal / FREE_DELIVERY) * 100);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110]" role="presentation">
          <motion.button
            type="button"
            aria-label="Close cart"
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l-2 border-ink bg-surface shadow-2xl dark:border-lime/30"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
          >
            <header className="flex items-center justify-between border-b border-content/10 px-5 py-5">
              <div>
                <p className="label-mono text-content-muted">Your bag</p>
                <h2 className="font-display text-2xl font-extrabold">
                  {count} {count === 1 ? "piece" : "pieces"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="rounded-full border border-content/15 p-2 transition hover:border-hotpink hover:text-hotpink"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {items.length > 0 && (
              <div className="border-b border-content/10 px-5 py-4">
                <p className="text-xs text-content-muted">
                  {remaining > 0 ? (
                    <>
                      Add <span className="font-semibold text-content">{formatKES(remaining)}</span>{" "}
                      for free Nairobi delivery
                    </>
                  ) : (
                    <span className="font-semibold text-lime">Free delivery unlocked ✦</span>
                  )}
                </p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-content/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-lime to-hotpink"
                    animate={{ width: `${progress}%` }}
                    transition={{ type: "spring", stiffness: 120, damping: 20 }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <div className="rounded-full border-2 border-dashed border-content/20 p-6">
                    <ShoppingBag className="h-10 w-10 text-content-muted" />
                  </div>
                  <div>
                    <p className="font-display text-xl font-bold">Nothing pressed yet.</p>
                    <p className="mt-1 text-sm text-content-muted">
                      Your bag is waiting to get loud.
                    </p>
                  </div>
                  <Link href="/shop" onClick={closeCart} className="btn-primary">
                    Shop the drops
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={`${item.productId}-${item.variantId ?? "base"}`}
                        layout
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 60, height: 0 }}
                        className="relative overflow-hidden rounded-2xl border border-content/10 bg-surface-soft"
                      >
                        <motion.div
                          drag="x"
                          dragConstraints={{ left: -140, right: 0 }}
                          dragElastic={0.2}
                          onDragEnd={(_, info) => {
                            if (info.offset.x < -90) {
                              removeItem(item.productId, item.variantId);
                            }
                          }}
                          className="flex gap-3 p-3"
                          data-cursor="drag"
                        >
                          <Link
                            href={`/shop/${item.slug}`}
                            onClick={closeCart}
                            className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-content/5"
                          >
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <Link
                              href={`/shop/${item.slug}`}
                              onClick={closeCart}
                              className="truncate font-display text-sm font-bold hover:text-lime"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-content-muted">
                              {[item.size, item.color].filter(Boolean).join(" / ") ||
                                "One size"}
                            </p>
                            <div className="mt-auto flex items-center justify-between gap-2">
                              <div className="flex items-center rounded-full border border-content/15">
                                <button
                                  type="button"
                                  aria-label={`Decrease quantity of ${item.name}`}
                                  onClick={() =>
                                    setQty(item.productId, item.variantId, item.qty - 1)
                                  }
                                  className="p-1.5 hover:text-lime"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="w-6 text-center font-mono text-xs">
                                  {item.qty}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Increase quantity of ${item.name}`}
                                  onClick={() =>
                                    setQty(item.productId, item.variantId, item.qty + 1)
                                  }
                                  className="p-1.5 hover:text-lime"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                              <p className="font-mono text-xs font-bold">
                                {formatKES(item.price * item.qty)}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => removeItem(item.productId, item.variantId)}
                          className="absolute right-2 top-2 rounded-full p-1.5 text-content-muted transition hover:bg-hotpink hover:text-ink"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <footer className="border-t border-content/10 px-5 py-5">
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-content-muted">Subtotal</span>
                  <span className="font-display text-lg font-bold">{formatKES(subtotal)}</span>
                </div>
                <p className="mb-4 text-[11px] text-content-muted">
                  Delivery and payment are confirmed at checkout.
                </p>
                <Link href="/checkout" onClick={closeCart} className="btn-primary w-full">
                  Checkout →
                </Link>
                <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-wider text-content-muted">
                  Swipe a card left to remove
                </p>
              </footer>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
