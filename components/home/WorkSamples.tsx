"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { PORTFOLIO_CATEGORIES } from "@/lib/constants";
import { BLUR_DATA_URL, cn } from "@/lib/utils";
import type { PortfolioCard } from "@/types/shop";

const ASPECTS = ["aspect-[4/5]", "aspect-square", "aspect-[4/3]", "aspect-[3/4]", "aspect-[4/5]"];

export function WorkSamples({ items }: { items: PortfolioCard[] }) {
  const [filter, setFilter] = useState("All");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const filtered = useMemo(
    () => (filter === "All" ? items : items.filter((item) => item.category === filter)),
    [items, filter]
  );

  const close = useCallback(() => setActiveIndex(null), []);
  const next = useCallback(
    () => setActiveIndex((index) => (index === null ? null : (index + 1) % filtered.length)),
    [filtered.length]
  );
  const previous = useCallback(
    () =>
      setActiveIndex((index) =>
        index === null ? null : (index - 1 + filtered.length) % filtered.length
      ),
    [filtered.length]
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") previous();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeIndex, close, next, previous]);

  const active = activeIndex !== null ? filtered[activeIndex] : null;

  return (
    <section className="container-x py-12 sm:py-20" aria-labelledby="work-heading">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="label-mono text-violet">Work samples</p>
          <h2 id="work-heading" className="display mt-2 text-4xl sm:text-6xl">
            Made loud.
          </h2>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter work samples">
          {PORTFOLIO_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => {
                setFilter(category);
                setActiveIndex(null);
              }}
              aria-pressed={filter === category}
              className={cn("chip", filter === category && "chip-active")}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-chunk border border-dashed border-content/20 p-10 text-center text-sm text-content-muted">
          Nothing here yet — this rack is being pressed.
        </p>
      ) : (
        <motion.div layout className="columns-2 gap-3 sm:gap-4 lg:columns-3">
          <AnimatePresence initial={false}>
            {filtered.map((item, index) => (
              <motion.button
                key={item.id}
                type="button"
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35 }}
                onClick={() => setActiveIndex(index)}
                className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-content/10 bg-surface-soft text-left sm:mb-4"
                aria-label={`Open ${item.title}`}
                data-cursor="view"
              >
                <div className={cn("relative w-full", ASPECTS[index % ASPECTS.length])}>
                  <motion.div layoutId={`sample-${item.id}`} className="absolute inset-0">
                    <Image
                      src={item.image}
                      alt={item.description || item.title}
                      fill
                      sizes="(max-width: 640px) 50vw, 33vw"
                      placeholder="blur"
                      blurDataURL={BLUR_DATA_URL}
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </motion.div>
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <p className="font-display text-sm font-bold text-paper">{item.title}</p>
                    <p className="font-mono text-[9px] uppercase tracking-widest text-lime">
                      {item.category}
                    </p>
                  </div>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <AnimatePresence>
        {active && activeIndex !== null && (
          <motion.div
            className="fixed inset-0 z-[140] flex flex-col bg-ink/95 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
          >
            <div className="flex items-center justify-between px-5 py-4 text-paper">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-lime">
                  {active.category} · {activeIndex + 1}/{filtered.length}
                </p>
                <h3 className="font-display text-lg font-bold">{active.title}</h3>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close gallery"
                className="rounded-full border border-paper/20 p-2 transition hover:border-lime hover:text-lime"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center px-4 pb-6">
              <button
                type="button"
                onClick={previous}
                aria-label="Previous sample"
                className="absolute left-2 z-10 rounded-full border border-paper/20 bg-ink/60 p-3 text-paper transition hover:border-lime hover:text-lime sm:left-8"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <motion.div
                key={active.id}
                layoutId={`sample-${active.id}`}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80) next();
                  else if (info.offset.x > 80) previous();
                }}
                className="relative h-[68vh] w-full max-w-4xl cursor-grab overflow-hidden rounded-2xl active:cursor-grabbing"
                data-cursor="drag"
              >
                <Image
                  src={active.image}
                  alt={active.description || active.title}
                  fill
                  sizes="90vw"
                  className="object-contain"
                  priority
                />
              </motion.div>

              <button
                type="button"
                onClick={next}
                aria-label="Next sample"
                className="absolute right-2 z-10 rounded-full border border-paper/20 bg-ink/60 p-3 text-paper transition hover:border-lime hover:text-lime sm:right-8"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>

            {active.description && (
              <p className="mx-auto max-w-xl px-6 pb-8 text-center text-sm text-paper/60">
                {active.description}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
