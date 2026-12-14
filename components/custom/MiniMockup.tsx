"use client";

import { motion } from "framer-motion";
import { COLORS, SERVICES } from "@/lib/constants";

export function MiniMockup({
  service,
  itemType,
  quantity,
  colors,
}: {
  service: string;
  itemType: string;
  quantity: string;
  colors: string[];
}) {
  const selected =
    COLORS.find((color) =>
      colors.some((name) => name.toLowerCase() === color.name.toLowerCase())
    ) ?? COLORS[2];
  const serviceMeta = SERVICES.find((entry) => entry.id === service);

  return (
    <div className="overflow-hidden rounded-chunk border border-content/15 bg-surface-soft">
      <div className="flex items-center justify-between border-b border-content/10 px-4 py-2.5">
        <p className="label-mono text-content-muted">Live mockup</p>
        <span className="flex gap-1" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-hotpink" />
          <span className="h-2 w-2 rounded-full bg-lime" />
          <span className="h-2 w-2 rounded-full bg-violet" />
        </span>
      </div>

      <div
        className="relative grid aspect-square place-items-center p-4"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      >
        <motion.svg
          viewBox="0 0 240 280"
          className="h-full w-full max-w-[240px] drop-shadow-[6px_6px_0_rgba(0,0,0,0.5)]"
          aria-label="Mockup preview"
          role="img"
        >
          <motion.path
            d="M78 34 L42 58 L20 108 L52 124 L64 102 L64 250 Q120 262 176 250 L176 102 L188 124 L220 108 L198 58 L162 34 Q120 56 78 34 Z"
            fill={selected.hex}
            stroke="#0B0B0F"
            strokeWidth="3"
            animate={{ fill: selected.hex }}
            transition={{ duration: 0.4 }}
          />
          <path
            d="M78 34 Q120 60 162 34"
            fill="none"
            stroke="#0B0B0F"
            strokeWidth="3"
            opacity="0.5"
          />
          <motion.g
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <text
              x="120"
              y="140"
              textAnchor="middle"
              fill={selected.name === "Paper" || selected.name === "Lime" ? "#0B0B0F" : "#F5F3EE"}
              style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 800 }}
            >
              {(itemType || "YOUR IDEA").slice(0, 16).toUpperCase()}
            </text>
            <text
              x="120"
              y="162"
              textAnchor="middle"
              fill={selected.name === "Paper" || selected.name === "Lime" ? "#0B0B0F" : "#C6FF3D"}
              style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: 2 }}
            >
              {serviceMeta ? serviceMeta.title.toUpperCase() : "CUSTOM"}
            </text>
            <text
              x="120"
              y="190"
              textAnchor="middle"
              fill={selected.name === "Paper" || selected.name === "Lime" ? "#0B0B0F" : "#F5F3EE"}
              opacity="0.65"
              style={{ fontFamily: "var(--font-mono)", fontSize: 8, letterSpacing: 2 }}
            >
              {quantity ? `${quantity} PCS` : "QTY TBC"}
            </text>
          </motion.g>
        </motion.svg>

        <span className="absolute right-3 top-3 rounded-full border border-ink bg-hotpink px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-ink">
          Preview
        </span>
      </div>

      <div className="border-t border-content/10 px-4 py-3">
        <p className="text-[11px] text-content-muted">
          This is a vibe preview, not the final artwork. We'll send a proper mockup to
          approve before pressing.
        </p>
      </div>
    </div>
  );
}
