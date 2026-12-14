"use client";

import { useEffect, useRef } from "react";
import { MARQUEE_ITEMS } from "@/lib/constants";

export function Marquee() {
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedRef = useRef(false);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedRef.current) return;

    let raf = 0;
    let last = window.scrollY;
    let velocity = 0;
    let position = 0;
    let direction = 1;
    let previousTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(64, now - previousTime) / 1000;
      previousTime = now;
      const track = trackRef.current;
      if (!track) {
        raf = requestAnimationFrame(tick);
        return;
      }

      const scrollY = window.scrollY;
      const delta = scrollY - last;
      last = scrollY;
      velocity = velocity * 0.9 + delta * 0.1;
      if (delta > 1.5) direction = 1;
      else if (delta < -1.5) direction = -1;

      const speed = 70 + Math.min(300, Math.abs(velocity) * 16);
      position -= speed * direction * dt;

      const half = track.scrollWidth / 2;
      if (half > 0) {
        position = ((position % half) + half) % half;
        track.style.transform = `translate3d(${-position}px,0,0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <section aria-hidden="true" className="relative my-10 overflow-hidden sm:my-16">
      <div className="-rotate-2 border-y-2 border-ink bg-lime py-4 text-ink shadow-[0_8px_0_rgba(0,0,0,0.35)]">
        <div ref={trackRef} className="flex w-max items-center will-change-transform">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {items.map((item, index) => (
                <span
                  key={`${copy}-${item}-${index}`}
                  className="flex items-center gap-6 px-5 font-display text-xl font-extrabold uppercase tracking-tight sm:text-3xl"
                >
                  {item}
                  <span className="text-base text-ink/60 sm:text-xl">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
