"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useCart } from "@/components/cart/CartProvider";
import { burstConfetti } from "@/lib/confetti";

export function SuccessCelebration({
  orderNumber,
  paid,
}: {
  orderNumber: string;
  paid: boolean;
}) {
  const { clear } = useCart();
  const fired = useRef(false);

  useEffect(() => {
    clear();
    if (fired.current) return;
    fired.current = true;
    const timer = setTimeout(() => burstConfetti(window.innerWidth / 2, window.innerHeight * 0.3), 250);
    return () => clearTimeout(timer);
  }, [clear]);

  return (
    <div className="text-center">
      <motion.div
        initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
        animate={{ scale: 1, rotate: 6, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="mx-auto grid h-20 w-20 place-items-center rounded-full border-2 border-ink bg-lime text-3xl text-ink shadow-hard"
        aria-hidden="true"
      >
        {paid ? "✓" : "⏳"}
      </motion.div>
      <p className="label-mono mt-6 text-lime">
        {paid ? "Payment confirmed" : "Order received"}
      </p>
      <h1 className="display mt-2 text-4xl sm:text-6xl">
        {paid ? "It's official." : "Almost there."}
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm text-content-muted">
        {paid
          ? "We're pressing your order and will email updates. Keep an eye on your phone too."
          : "We've logged your order. If you cancelled the payment prompt, reply to our email and we'll resend it."}
      </p>
      <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-content-muted">
        Order {orderNumber}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn-primary">
          Keep shopping
        </Link>
        <Link href="/contact" className="btn-outline">
          Need help?
        </Link>
      </div>
    </div>
  );
}
