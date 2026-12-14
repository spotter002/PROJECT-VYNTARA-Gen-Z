"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Plus } from "lucide-react";
import { PRESS_SURFACES } from "@/lib/constants";
import { BLUR_DATA_URL } from "@/lib/utils";
import { Squiggle } from "@/components/ui/Doodles";

function TiltTile({
  item,
  index,
}: {
  item: (typeof PRESS_SURFACES)[number];
  index: number;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rotateX = useSpring(0, { stiffness: 180, damping: 18 });
  const rotateY = useSpring(0, { stiffness: 180, damping: 18 });
  const wide = index === 0 || index === 5;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={wide ? "md:col-span-2" : ""}
    >
      <motion.div
        ref={ref}
        onMouseMove={(event) => {
          if (reduced || !ref.current) return;
          const rect = ref.current.getBoundingClientRect();
          rotateY.set(
            ((event.clientX - rect.left) / rect.width - 0.5) * 20
          );
          rotateX.set(
            -((event.clientY - rect.top) / rect.height - 0.5) * 20
          );
        }}
        onMouseLeave={() => {
          rotateX.set(0);
          rotateY.set(0);
        }}
        style={{ rotateX, rotateY, transformPerspective: 800 }}
        className="group relative h-[210px] overflow-hidden rounded-chunk border border-content/15 bg-surface-soft shadow-hard transition-shadow hover:shadow-hard-pink sm:h-[250px]"
        data-cursor="view"
      >
        <Link href={`/shop?category=${item.slug}`} className="block h-full w-full">
          <Image
            src={item.image}
            alt={`${item.name} ready for heat press printing`}
            fill
            sizes={wide ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 50vw, 25vw"}
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
          <div className="absolute inset-x-4 bottom-4 text-paper">
            <p className="font-display text-lg font-extrabold uppercase leading-none sm:text-2xl">
              {item.name}
            </p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.22em] text-paper/60">
              {item.note}
            </p>
          </div>
          <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-hotpink text-ink transition-transform duration-500 group-hover:rotate-90 sm:h-9 sm:w-9">
            <Plus className="h-5 w-5" strokeWidth={3} />
          </span>
        </Link>
      </motion.div>
    </motion.div>
  );
}

export function PressGrid() {
  return (
    <section className="container-x py-10 sm:py-16">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="label-mono text-lime">What we press</p>
          <h2 className="display mt-2 text-4xl sm:text-6xl">Eight ways.</h2>
        </div>
        <div className="flex items-center gap-3 text-content-muted">
          <Squiggle className="h-5 w-20 text-hotpink" />
          <p className="max-w-[26ch] text-sm">One machine. Everything you wear, carry or gift.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {PRESS_SURFACES.map((item, index) => (
          <TiltTile key={`${item.name}-${index}`} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}
