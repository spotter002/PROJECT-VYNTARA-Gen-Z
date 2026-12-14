"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<"default" | "view" | "drag" | "hidden">("default");
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 150, damping: 15, mass: 0.4 });
  const ringY = useSpring(y, { stiffness: 150, damping: 15, mass: 0.4 });

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;

    setEnabled(true);
    document.body.dataset.customCursor = "true";

    const move = (event: MouseEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };

    const over = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-cursor], a, button, input, textarea, select"
      );
      if (!target) {
        setMode("default");
        return;
      }
      const hint = target.dataset.cursor;
      if (hint === "view" || hint === "drag") setMode(hint);
      else if (target.dataset.cursor === "hide") setMode("hidden");
      else setMode("default");
    };

    window.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseover", over, { passive: true });

    return () => {
      delete document.body.dataset.customCursor;
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseover", over);
    };
  }, [x, y]);

  if (!enabled) return null;

  const large = mode === "view" || mode === "drag";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[120]">
      <motion.div
        className="absolute top-0 left-0 rounded-full"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
        animate={{ opacity: mode === "hidden" ? 0 : 1 }}
      >
        <div className="h-[14px] w-[14px] rounded-full bg-lime" />
      </motion.div>

      <motion.div
        className="absolute top-0 left-0 flex items-center justify-center rounded-full border border-lime/70 bg-lime/10 backdrop-blur-[2px]"
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: large ? 80 : 40,
          height: large ? 80 : 40,
          backgroundColor: large ? "#C6FF3D" : "rgba(198,255,61,0.06)",
          opacity: mode === "hidden" ? 0 : 1,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
      >
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-ink">
          {mode === "view" ? "VIEW" : mode === "drag" ? "DRAG" : ""}
        </span>
      </motion.div>
    </div>
  );
}
