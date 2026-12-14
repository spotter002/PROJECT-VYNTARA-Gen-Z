"use client";

import { useEffect } from "react";
import type Lenis from "lenis";

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([lenisModule, gsapModule, triggerModule]) => {
        if (disposed) return;
        const LenisCtor = lenisModule.default;
        const { gsap } = gsapModule;
        const { ScrollTrigger } = triggerModule;

        gsap.registerPlugin(ScrollTrigger);

        const lenis = new LenisCtor({
          duration: 0.7,
          easing: (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
          smoothWheel: false,
          touchMultiplier: 1,
        });

        lenis.on("scroll", ScrollTrigger.update);

        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        const handleAnchor = (event: MouseEvent) => {
          const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
            'a[href^="#"]'
          );
          if (!anchor) return;
          const id = anchor.getAttribute("href");
          if (!id || id === "#") return;
          const target = document.querySelector(id);
          if (!target) return;
          event.preventDefault();
          lenis.scrollTo(target as HTMLElement, { offset: -90 });
        };
        document.addEventListener("click", handleAnchor);
        document.documentElement.classList.add("lenis");

        cleanup = () => {
          document.removeEventListener("click", handleAnchor);
          document.documentElement.classList.remove("lenis");
          gsap.ticker.remove(tick);
          lenis.destroy();
        };

        if (disposed) cleanup();
      }
    );

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return null;
}
