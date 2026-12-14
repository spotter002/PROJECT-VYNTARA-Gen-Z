"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowLeftRight } from "lucide-react";
import { AFTER_IMAGE, BEFORE_IMAGE } from "@/lib/media";

export function BeforeAfter() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [percent, setPercent] = useState(50);
  const raw = useMotionValue(50);
  const smooth = useSpring(raw, { stiffness: 220, damping: 22 });

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const next = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
      raw.set(next);
      setPercent(next);
    },
    [raw]
  );

  return (
    <section className="container-x py-12 sm:py-20" aria-labelledby="before-heading">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="label-mono text-hotpink">Before / after</p>
          <h2 id="before-heading" className="display mt-2 text-4xl sm:text-6xl">
            Blank to loud.
          </h2>
        </div>
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-content-muted">
          <ArrowLeftRight className="h-4 w-4" /> Drag the handle
        </p>
      </div>

      <div
        ref={containerRef}
        className="relative aspect-[16/10] w-full select-none overflow-hidden rounded-chunk border border-content/15 shadow-hard"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          updateFromClientX(event.clientX);
        }}
        onPointerMove={(event) => {
          if (event.buttons > 0) updateFromClientX(event.clientX);
        }}
        data-cursor="drag"
      >
        <Image
          src={AFTER_IMAGE}
          alt="Black t-shirt with a finished printed design"
          fill
          sizes="(max-width: 1024px) 100vw, 1100px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/40 to-transparent" />

        <div
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${percent}%` }}
        >
          <div className="relative h-full w-full">
            <Image
              src={BEFORE_IMAGE}
              alt="Blank white t-shirt before printing"
              fill
              sizes="(max-width: 1024px) 100vw, 1100px"
              className="object-cover grayscale"
            />
            <div className="absolute inset-0 bg-paper/10" />
          </div>
        </div>

        <span className="absolute left-4 top-4 rounded-full border border-paper/20 bg-ink/70 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-paper backdrop-blur">
          Before
        </span>
        <span className="absolute right-4 top-4 rounded-full border border-ink bg-lime px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-ink">
          After
        </span>

        <motion.div
          className="absolute inset-y-0 z-10 w-1 -translate-x-1/2 bg-lime"
          style={{ left: reduced ? `${percent}%` : smooth }}
        >
          <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-lime text-ink shadow-hard">
            <ArrowLeftRight className="h-5 w-5" />
          </span>
        </motion.div>

        <label className="sr-only" htmlFor="before-after-range">
          Reveal printed shirt
        </label>
        <input
          id="before-after-range"
          type="range"
          min={0}
          max={100}
          value={Math.round(percent)}
          onChange={(event) => {
            const value = Number(event.target.value);
            raw.set(value);
            setPercent(value);
          }}
          className="absolute bottom-3 left-1/2 z-20 w-[70%] -translate-x-1/2 accent-lime sm:hidden"
        />
      </div>
    </section>
  );
}
