"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { HERO_IMAGES } from "@/lib/media";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { RotatingBadge, StarDoodle, Squiggle } from "@/components/ui/Doodles";
import { BLUR_DATA_URL } from "@/lib/utils";

const FLEX_COLORS = ["text-lime", "text-hotpink", "text-violet"];

function FloatingCard({
  src,
  alt,
  className,
  rotate,
  depth,
  duration,
  delay,
  sizes,
  mx,
  my,
  reduced,
  priority,
}: {
  src: string;
  alt: string;
  className: string;
  rotate: number;
  depth: number;
  duration: number;
  delay: number;
  sizes: string;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  reduced: boolean;
  priority?: boolean;
}) {
  const x = useTransform(mx, (value) => value * depth);
  const y = useTransform(my, (value) => value * depth);

  return (
    <motion.div className={`absolute ${className}`} style={reduced ? undefined : { x, y }}>
      <motion.div
        className="relative h-full w-full"
        animate={reduced ? undefined : { y: [0, -12, 0] }}
        transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
        style={{ rotate }}
      >
        <div className="group relative h-full w-full overflow-hidden rounded-2xl border-2 border-paper bg-paper p-1.5 shadow-[6px_6px_0_#000]">
          <div className="relative h-full w-full overflow-hidden rounded-xl bg-ink/10">
            <Image
              src={src}
              alt={alt}
              fill
              priority={priority}
              sizes={sizes}
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
          <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-ink bg-hotpink font-mono text-[10px] font-bold text-ink">
            ✦
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Hero() {
  const router = useRouter();
  const reduced = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smoothX = useSpring(mx, { stiffness: 60, damping: 18 });
  const smoothY = useSpring(my, { stiffness: 60, damping: 18 });
  const [colorIndex, setColorIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => {
      setColorIndex((index) => (index + 1) % FLEX_COLORS.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [reduced]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  function handlePointer(event: React.MouseEvent<HTMLElement>) {
    if (reduced || !isDesktop) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mx.set((event.clientX - rect.left) / rect.width - 0.5);
    my.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  const words = ["PRINT", "PRESS", "FLEX"];

  return (
    <section
      ref={sectionRef}
      onMouseMove={isDesktop ? handlePointer : undefined}
      onMouseLeave={isDesktop ? () => {
        mx.set(0);
        my.set(0);
      } : undefined}
      className="relative overflow-hidden pb-16 pt-6 sm:pb-24 sm:pt-10"
    >
      <div className="container-x grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        <div className="relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="label-mono flex items-center gap-2 text-content-muted"
          >
            <span className="inline-block h-2 w-2 rounded-full bg-lime" />
            Nairobi · heat press + vinyl
          </motion.p>

          <h1 className="display mt-5 text-[clamp(3.1rem,12vw,7.4rem)]">
            {words.map((word, index) => (
              <span key={word} className="block overflow-hidden pb-1">
                <motion.span
                  className={`block ${
                    word === "FLEX" ? FLEX_COLORS[colorIndex] : "text-content"
                  } transition-colors duration-300`}
                  initial={reduced ? { y: 0 } : { y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.25 + index * 0.15,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.85 }}
            className="mt-5 max-w-[34ch] text-base text-content-muted sm:text-lg"
          >
            Wear your world. We press it, cut it, flex it.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <MagneticButton
              className="btn-primary !px-8 !py-4 text-sm"
              onClick={() => router.push("/shop")}
            >
              Shop now <ArrowDownRight className="h-4 w-4" />
            </MagneticButton>
            <Link href="/custom" className="btn-outline !px-8 !py-4 text-sm">
              Custom order
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="mt-10 hidden items-center gap-3 text-content-muted sm:flex"
          >
            <Squiggle className="h-5 w-16 text-lime" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
              1,700+ pieces pressed
            </span>
          </motion.div>
        </div>

        <div className="relative mx-auto hidden h-[420px] w-full max-w-[560px] sm:h-[520px] md:block lg:h-[600px]">
          <div className="absolute inset-0 rounded-full bg-violet/20 blur-3xl" aria-hidden="true" />

          <FloatingCard
            src={HERO_IMAGES.hoodie}
            alt="Streetwear hoodie styled for a flatlay"
            className="left-0 top-2 h-[48%] w-[44%]"
            rotate={-6}
            depth={40}
            duration={4.8}
            delay={0.1}
            sizes="(max-width: 1024px) 45vw, 240px"
            mx={smoothX}
            my={smoothY}
            reduced={reduced}
            priority
          />
          <FloatingCard
            src={HERO_IMAGES.jersey}
            alt="Custom soccer jersey with printed number"
            className="right-0 top-0 h-[44%] w-[40%]"
            rotate={5}
            depth={28}
            duration={5.4}
            delay={0.6}
            sizes="(max-width: 1024px) 40vw, 220px"
            mx={smoothX}
            my={smoothY}
            reduced={reduced}
          />
          <FloatingCard
            src={HERO_IMAGES.animeTee}
            alt="Anime-inspired graphic t-shirt"
            className="left-[24%] top-[32%] z-20 h-[40%] w-[38%]"
            rotate={-2}
            depth={18}
            duration={5}
            delay={0.3}
            sizes="(max-width: 1024px) 40vw, 230px"
            mx={smoothX}
            my={smoothY}
            reduced={reduced}
          />
          <FloatingCard
            src={HERO_IMAGES.sneakers}
            alt="Custom painted sneakers"
            className="bottom-2 left-1 h-[36%] w-[38%]"
            rotate={4}
            depth={34}
            duration={6}
            delay={0.9}
            sizes="(max-width: 1024px) 38vw, 210px"
            mx={smoothX}
            my={smoothY}
            reduced={reduced}
          />
          <FloatingCard
            src={HERO_IMAGES.mug}
            alt="Printed ceramic mug"
            className="bottom-6 right-0 h-[34%] w-[34%]"
            rotate={-4}
            depth={24}
            duration={4.4}
            delay={0.45}
            sizes="(max-width: 1024px) 35vw, 190px"
            mx={smoothX}
            my={smoothY}
            reduced={reduced}
          />

          <RotatingBadge className="absolute -bottom-2 right-[8%] z-30 h-24 w-24 sm:h-28 sm:w-28" />
          <StarDoodle className="absolute left-[2%] top-[55%] z-30 h-7 w-7 text-hotpink" />
        </div>
      </div>

      <div className="container-x mt-8 hidden justify-center sm:flex">
        <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-content-muted">
          Scroll to get loud
          <motion.span
            animate={reduced ? undefined : { y: [0, 6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          >
            ↓
          </motion.span>
        </span>
      </div>
    </section>
  );
}
