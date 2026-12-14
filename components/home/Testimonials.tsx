"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Star } from "lucide-react";
import { BLUR_DATA_URL } from "@/lib/utils";
import type { TestimonialCard } from "@/types/shop";

export function Testimonials({ items }: { items: TestimonialCard[] }) {
  const [cards, setCards] = useState(items);
  const [direction, setDirection] = useState(1);
  const [seed, setSeed] = useState(0);

  function dismiss(index: number, dir: number) {
    setDirection(dir);
    setCards((current) => current.filter((_, i) => i !== index));
  }

  return (
    <section className="container-x py-14 sm:py-24" aria-labelledby="testimonials-heading">
      <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="label-mono text-violet">Customer noise</p>
          <h2 id="testimonials-heading" className="display mt-2 text-4xl sm:text-6xl">
            They said it.
          </h2>
        </div>
        <p className="max-w-[28ch] text-sm text-content-muted">
          Swipe a card away. There is more where that came from.
        </p>
      </div>

      <div className="relative mx-auto h-[430px] w-full max-w-md sm:h-[400px]">
        <AnimatePresence initial={false} custom={direction}>
          {cards.length === 0 && (
            <motion.button
              key="reset"
              type="button"
              onClick={() => {
                setDirection(1);
                setCards([...items]);
                setSeed((value) => value + 1);
              }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-x-0 top-1/2 mx-auto w-fit rounded-full border-2 border-lime bg-lime px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
            >
              Read them again
            </motion.button>
          )}

          {cards
            .map((card, index) => ({ card, index }))
            .reverse()
            .map(({ card, index }) => {
              const isTop = index === 0;
              return (
                <motion.article
                  key={`${seed}-${card.id}`}
                  custom={direction}
                  initial={{ opacity: 0, y: 30, scale: 0.92 }}
                  animate={{
                    opacity: 1,
                    y: index * 12,
                    scale: 1 - index * 0.035,
                    rotate: index % 2 === 0 ? -2 + index : 2 - index,
                    zIndex: cards.length - index,
                  }}
                  exit={{
                    x: direction * 520,
                    rotate: direction * 24,
                    opacity: 0,
                    transition: { duration: 0.35 },
                  }}
                  transition={{ type: "spring", stiffness: 220, damping: 24 }}
                  drag={isTop ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.9}
                  onDragEnd={(_, info) => {
                    if (Math.abs(info.offset.x) > 110) {
                      dismiss(index, info.offset.x > 0 ? 1 : -1);
                    }
                  }}
                  whileDrag={{ scale: 1.02, cursor: "grabbing" }}
                  className="absolute inset-x-0 top-0 origin-bottom rounded-chunk border border-content/15 bg-surface-soft p-5 shadow-hard"
                  data-cursor={isTop ? "drag" : undefined}
                >
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-14 overflow-hidden rounded-full border-2 border-lime">
                        <Image
                          src={card.image}
                          alt={`Portrait of ${card.name}`}
                          fill
                          sizes="56px"
                          placeholder="blur"
                          blurDataURL={BLUR_DATA_URL}
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-display text-base font-bold">{card.name}</p>
                        <div className="mt-0.5 flex gap-0.5" aria-label={`${card.rating} out of 5 stars`}>
                          {Array.from({ length: 5 }).map((_, starIndex) => (
                            <Star
                              key={starIndex}
                              className={`h-3 w-3 ${
                                starIndex < card.rating
                                  ? "fill-lime text-lime"
                                  : "text-content/20"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="ml-auto font-display text-4xl leading-none text-lime/30">
                        ”
                      </span>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-content/90">{card.text}</p>
                    {isTop && (
                      <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.2em] text-content-muted">
                        ← Swipe →
                      </p>
                    )}
                </motion.article>
              );
            })}
        </AnimatePresence>
      </div>
    </section>
  );
}
