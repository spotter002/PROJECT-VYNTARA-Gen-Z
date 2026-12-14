"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { count, pulse, openCart, hydrated } = useCart();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      if (y > 140 && y > lastY) setHidden(true);
      else if (y < lastY - 4) setHidden(false);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <a
        href="#main"
        className="sr-only fixed left-4 top-4 z-[130] rounded-full bg-lime px-4 py-2 font-mono text-xs text-ink focus:not-sr-only"
      >
        Skip to content
      </a>

      <motion.header
        animate={{ y: hidden && !menuOpen ? "-140%" : "0%" }}
        transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
        className="fixed inset-x-0 top-3 z-[90] flex justify-center px-4 sm:top-5"
      >
        <nav
          aria-label="Main"
          className={cn(
            "flex w-full max-w-4xl items-center justify-between gap-3 rounded-full border px-3 py-2 transition-all duration-300 sm:px-4",
            scrolled
              ? "border-content/20 bg-surface/80 shadow-hard-sm backdrop-blur-xl dark:border-paper/20"
              : "border-content/10 bg-surface/55 backdrop-blur-md"
          )}
        >
          <Link
            href="/"
            className="group flex items-center gap-2 rounded-full px-2 py-1"
            aria-label="Vyntara home"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-lime font-display text-sm font-black text-ink shadow-hard-sm transition group-hover:rotate-12">
              V
            </span>
            <span className="font-display text-sm font-extrabold uppercase tracking-tight">
              Vyntara
            </span>
          </Link>

          <ul className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "link-underline font-mono text-[11px] uppercase tracking-[0.18em] transition-colors hover:text-content",
                    pathname.startsWith(link.href)
                      ? "text-lime"
                      : "text-content-muted"
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5">
            <ThemeToggle className="hidden sm:inline-flex" />
            <button
              type="button"
              id="cart-icon"
              onClick={openCart}
              className="relative rounded-full border border-content/15 p-2.5 transition hover:border-lime hover:text-lime"
              aria-label={`Open cart${count ? `, ${count} items` : ""}`}
            >
              <motion.span
                key={`cart-${pulse}`}
                animate={pulse ? { scale: [1, 1.25, 1] } : {}}
                transition={{ duration: 0.35 }}
                className="block"
              >
                <ShoppingBag className="h-4 w-4" />
              </motion.span>
              {hydrated && count > 0 && (
                <motion.span
                  key={`badge-${pulse}-${count}`}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 16 }}
                  className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-hotpink px-1 font-mono text-[10px] font-bold text-ink"
                >
                  {count > 99 ? "99+" : count}
                </motion.span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="relative z-[115] grid h-10 w-10 place-items-center rounded-full border border-content/15 lg:hidden"
            >
              <span className="sr-only">Menu</span>
              {menuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <span className="flex flex-col gap-1.5">
                  <motion.span
                    animate={{ rotate: 0, y: 0 }}
                    className="block h-[2px] w-5 bg-content"
                  />
                  <span className="block h-[2px] w-3.5 self-end bg-content" />
                </span>
              )}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-[100] bg-ink text-paper lg:hidden"
            initial={{ clipPath: "circle(0% at 90% 5%)" }}
            animate={{ clipPath: "circle(150% at 90% 5%)" }}
            exit={{ clipPath: "circle(0% at 90% 5%)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="flex h-full flex-col justify-between px-6 pb-10 pt-20">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="mb-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-paper/70 transition hover:text-lime"
                aria-label="Go back"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <ul className="space-y-1">
                {NAV_LINKS.map((link, index) => (
                  <motion.li
                    key={link.href}
                    initial={{ y: 60, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.12 + index * 0.08, duration: 0.5 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="group flex items-baseline justify-between border-b border-paper/10 py-4"
                    >
                      <span className="font-display text-5xl font-extrabold uppercase leading-none transition-colors group-hover:text-lime">
                        {link.label}
                      </span>
                      <span className="font-mono text-[10px] text-paper/40">
                        0{index + 1}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="space-y-5"
              >
                <div className="flex items-center gap-3">
                  <ThemeToggle className="border-paper/20 text-paper" />
                  <Link
                    href="/custom"
                    onClick={() => setMenuOpen(false)}
                    className="btn-primary flex-1"
                  >
                    Custom order
                  </Link>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-paper/40">
                  Nairobi, Kenya · Made loud
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
