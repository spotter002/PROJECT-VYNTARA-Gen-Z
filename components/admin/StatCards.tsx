"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Clock, MessageSquareQuote, Package } from "lucide-react";
import { formatKES } from "@/lib/utils";

const CARDS = [
  { key: "today", label: "Revenue today", icon: ArrowUpRight, accent: "text-lime" },
  { key: "week", label: "Revenue this week", icon: ArrowUpRight, accent: "text-violet" },
  { key: "month", label: "Revenue this month", icon: ArrowUpRight, accent: "text-hotpink" },
  { key: "pending", label: "Pending orders", icon: Clock, accent: "text-hotpink" },
  { key: "quotes", label: "New quotes", icon: MessageSquareQuote, accent: "text-violet" },
  { key: "lowStock", label: "Low stock variants", icon: Package, accent: "text-lime" },
] as const;

export function StatCards({
  values,
}: {
  values: {
    today: number;
    week: number;
    month: number;
    pending: number;
    quotes: number;
    lowStock: number;
  };
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {CARDS.map((card, index) => {
        const Icon = card.icon;
        const value = values[card.key];
        const isMoney = card.key === "today" || card.key === "week" || card.key === "month";
        return (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06, duration: 0.4 }}
            className="rounded-chunk border border-content/10 bg-surface-soft p-4"
          >
            <div className="flex items-center justify-between">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-content-muted">
                {card.label}
              </p>
              <Icon className={`h-4 w-4 ${card.accent}`} />
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold tabular-nums">
              {isMoney ? formatKES(value) : value}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
