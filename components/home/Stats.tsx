"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { STATS } from "@/lib/constants";
import { burstConfetti } from "@/lib/confetti";

function Counter({
  value,
  suffix,
  label,
  index,
  onComplete,
}: {
  value: number;
  suffix: string;
  label: string;
  index: number;
  onComplete: (index: number, element: HTMLElement) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const fired = useRef(false);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.8,
      delay: index * 0.12,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
      onComplete: () => {
        if (!fired.current && ref.current) {
          fired.current = true;
          onComplete(index, ref.current);
        }
      },
    });
    return () => controls.stop();
  }, [inView, value, index, reduced, onComplete]);

  return (
    <div ref={ref} className="text-center">
      <p className="font-display text-4xl font-extrabold tabular-nums sm:text-6xl">
        {display.toLocaleString("en-KE")}
        <span className="text-lime">{suffix}</span>
      </p>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.24em] text-content-muted">
        {label}
      </p>
    </div>
  );
}

export function Stats() {
  const reduced = useReducedMotion();
  const handled = useRef<Set<number>>(new Set());

  function handleComplete(index: number, element: HTMLElement) {
    if (reduced || handled.current.has(index)) return;
    handled.current.add(index);
    const rect = element.getBoundingClientRect();
    burstConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  return (
    <section className="border-y border-content/10 bg-surface-soft py-12 sm:py-16">
      <div className="container-x grid grid-cols-2 gap-8 lg:grid-cols-4">
        {STATS.map((stat, index) => (
          <Counter
            key={stat.label}
            value={stat.value}
            suffix={stat.suffix}
            label={stat.label}
            index={index}
            onComplete={handleComplete}
          />
        ))}
      </div>
    </section>
  );
}
