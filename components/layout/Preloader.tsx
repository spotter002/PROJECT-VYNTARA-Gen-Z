"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const LETTERS = "VYNTARA".split("");
const STORAGE_KEY = "vyntara:visited";

export function Preloader() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem(STORAGE_KEY)) return;
    setVisible(true);

    const finish = setTimeout(() => {
      sessionStorage.setItem(STORAGE_KEY, "1");
      setExiting(true);
      setTimeout(() => setVisible(false), 320);
    }, 220);

    return () => clearTimeout(finish);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <div className="fixed inset-0 z-[200] overflow-hidden" aria-hidden="true">
          <motion.div
            className="absolute inset-x-0 top-0 h-1/2 bg-ink"
            animate={exiting ? { y: "-100%" } : { y: 0 }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 h-1/2 bg-ink"
            animate={exiting ? { y: "100%" } : { y: 0 }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          />

          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center"
            animate={exiting ? { opacity: 0, scale: 0.96 } : { opacity: 1 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex overflow-hidden pb-2">
              {LETTERS.map((letter, index) => (
                <motion.span
                  key={`${letter}-${index}`}
                  className="font-display text-[15vw] font-extrabold leading-none text-lime sm:text-[96px]"
                  initial={reduced ? { opacity: 1 } : { y: "-120%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    delay: 0.08 + index * 0.06,
                    type: "spring",
                    stiffness: 380,
                    damping: 18,
                  }}
                >
                  {letter}
                </motion.span>
              ))}
            </div>

            <motion.div className="mt-8 h-[3px] w-52 overflow-hidden rounded-full bg-paper/15">
              <motion.div
                className="h-full bg-lime"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 0.55, ease: "easeInOut", delay: 0.1 }}
              />
            </motion.div>
            <p className="label-mono mt-4 text-paper/50">Made loud · Nairobi</p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
