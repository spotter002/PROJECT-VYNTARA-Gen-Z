"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";

export function PageTransition() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const firstRender = useRef(true);
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (reduced) return;

    setLabel(pathname.startsWith("/shop") ? "SHOP" : pathname.replace("/", "").toUpperCase() || "HOME");
    setPhase("in");
    setActive(true);

    const outTimer = setTimeout(() => setPhase("out"), 260);
    const endTimer = setTimeout(() => setActive(false), 620);

    return () => {
      clearTimeout(outTimer);
      clearTimeout(endTimer);
    };
  }, [pathname, reduced]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key={`${pathname}-${phase}`}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[150] flex items-center justify-center bg-lime"
          initial={{ y: phase === "in" ? "100%" : 0 }}
          animate={{ y: phase === "in" ? 0 : "-100%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.34, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.span
            className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-6xl"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.06, duration: 0.18 }}
          >
            {label ? "VYNTARA" : ""}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
