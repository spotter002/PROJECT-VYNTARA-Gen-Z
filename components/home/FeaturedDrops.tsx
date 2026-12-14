"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import type { ShopProduct } from "@/types/shop";

export function FeaturedDrops({ products }: { products: ShopProduct[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 768) return;

    let ctxCleanup: (() => void) | undefined;
    let cancelled = false;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled || !sectionRef.current || !trackRef.current) return;
        gsap.registerPlugin(ScrollTrigger);

        const context = gsap.context(() => {
          const track = trackRef.current!;
          const distance = track.scrollWidth - window.innerWidth + 96;
          if (distance <= 0) return;

          gsap.to(track, {
            x: -distance,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: () => `+=${distance + 200}`,
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          });
        }, sectionRef);

        ctxCleanup = () => context.revert();
      }
    );

    return () => {
      cancelled = true;
      ctxCleanup?.();
    };
  }, [products.length]);

  if (products.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-y border-content/10 bg-surface-soft py-10 md:h-screen md:py-0"
      aria-labelledby="drops-heading"
    >
      <div className="flex h-full flex-col justify-center">
        <div className="container-x mb-6 flex items-end justify-between gap-4 md:mb-8">
          <div>
            <p className="label-mono text-hotpink">Featured drops</p>
            <h2 id="drops-heading" className="display mt-2 text-4xl sm:text-6xl">
              Fresh off the press.
            </h2>
          </div>
          <Link
            href="/shop"
            className="hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-content-muted transition hover:text-lime sm:flex"
          >
            All products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="overflow-x-auto pb-4 no-scrollbar md:overflow-visible">
          <div
            ref={trackRef}
            className="flex w-max gap-4 px-5 sm:gap-6 sm:px-8 lg:px-12"
          >
            {products.map((product, index) => (
              <div key={product.id} className="w-[68vw] shrink-0 sm:w-[40vw] md:w-[320px]">
                <ProductCard product={product} index={index} priority={index < 2} />
              </div>
            ))}
            <Link
              href="/shop"
              className="flex w-[60vw] shrink-0 flex-col items-center justify-center gap-3 rounded-chunk border-2 border-dashed border-content/20 p-8 text-center transition hover:border-lime hover:text-lime sm:w-[280px]"
            >
              <span className="font-display text-3xl font-extrabold">More drops</span>
              <ArrowRight className="h-8 w-8" />
              <span className="font-mono text-[10px] uppercase tracking-widest text-content-muted">
                Shop everything
              </span>
            </Link>
          </div>
        </div>

        <p className="container-x mt-4 hidden font-mono text-[10px] uppercase tracking-[0.25em] text-content-muted md:block">
          ↓ Scroll to slide
        </p>
      </div>
    </section>
  );
}
