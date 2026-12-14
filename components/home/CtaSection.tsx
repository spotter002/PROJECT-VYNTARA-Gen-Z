"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ArrowDoodle, StarDoodle } from "@/components/ui/Doodles";
import { whatsappLink } from "@/lib/utils";

export function CtaSection({ whatsappNumber }: { whatsappNumber: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 85%", "end 55%"],
  });
  const clip = useTransform(scrollYProgress, [0, 1], ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]);

  const href = whatsappLink(whatsappNumber, "Hi Vyntara! I've got an idea 🔥");

  return (
    <section
      ref={ref}
      className="relative overflow-hidden border-y border-content/10 bg-surface-soft py-16 sm:py-24"
      aria-labelledby="cta-heading"
    >
      <div className="container-x relative">
        <StarDoodle className="absolute right-6 top-0 h-8 w-8 text-hotpink" />
        <ArrowDoodle className="absolute -left-2 bottom-4 h-16 w-20 rotate-12 text-lime" />

        <h2 id="cta-heading" className="display text-center text-[clamp(2.7rem,12vw,9rem)]">
          <span className="relative inline-block">
            <span className="text-stroke">GOT AN IDEA?</span>
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 text-lime"
              style={{ clipPath: reduced ? "inset(0 0 0 0)" : clip }}
            >
              GOT AN IDEA?
            </motion.span>
          </span>
        </h2>

        <div className="mt-8 flex flex-col items-center gap-4">
          <MagneticButton
            className="btn-primary !px-8 !py-4 text-sm"
            onClick={() => window.open(href, "_blank", "noopener,noreferrer")}
          >
            <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
          </MagneticButton>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-content-muted">
            We reply within 24h · Nairobi
          </p>
        </div>
      </div>
    </section>
  );
}
