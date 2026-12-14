"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import { Check, Flame, Send, Truck } from "lucide-react";
import { HOW_IT_WORKS } from "@/lib/constants";

const ICONS = { send: Send, check: Check, flame: Flame, truck: Truck };

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 60%"],
  });

  return (
    <section className="container-x py-14 sm:py-24" aria-labelledby="how-heading">
      <div className="mb-10 max-w-xl">
        <p className="label-mono text-lime">How it works</p>
        <h2 id="how-heading" className="display mt-2 text-4xl sm:text-6xl">
          Idea to flex.
        </h2>
      </div>

      <div ref={ref} className="relative">
        <svg
          className="pointer-events-none absolute left-0 top-12 hidden h-24 w-full lg:block"
          viewBox="0 0 1000 100"
          fill="none"
          aria-hidden="true"
          preserveAspectRatio="none"
        >
          <path
            d="M40 60 C 180 10, 260 90, 390 50 S 610 10, 730 55 S 900 95, 970 35"
            stroke="currentColor"
            className="text-content/15"
            strokeWidth="2.5"
            strokeDasharray="8 10"
          />
          {reduced ? (
            <path
              d="M40 60 C 180 10, 260 90, 390 50 S 610 10, 730 55 S 900 95, 970 35"
              stroke="#C6FF3D"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="8 10"
            />
          ) : (
            <motion.path
              d="M40 60 C 180 10, 260 90, 390 50 S 610 10, 730 55 S 900 95, 970 35"
              stroke="#C6FF3D"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="8 10"
              style={{ pathLength: scrollYProgress }}
            />
          )}
        </svg>

        <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {HOW_IT_WORKS.map((step, index) => {
            const Icon = ICONS[step.icon as keyof typeof ICONS];
            return (
              <motion.li
                key={step.title}
                initial={{ opacity: 0, y: 30, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ delay: index * 0.12, duration: 0.5, type: "spring", stiffness: 160 }}
                className="relative"
              >
                <div className="card-chunk h-full p-5">
                  <div className="flex items-start justify-between">
                    <span className="grid h-16 w-16 -rotate-6 place-items-center rounded-full border-2 border-ink bg-lime text-ink shadow-hard transition-transform hover:rotate-6">
                      <Icon className="h-7 w-7" strokeWidth={2.2} />
                    </span>
                    <span className="font-display text-4xl font-extrabold text-content/10">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-extrabold uppercase">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm text-content-muted">{step.line}</p>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
