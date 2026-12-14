"use client";

import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/utils";

export function WhatsAppButton({ number }: { number: string }) {
  return (
    <a
      href={whatsappLink(number, "Hi Vyntara! I want to make something loud 🔥")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Vyntara on WhatsApp"
      className="group fixed bottom-20 right-4 z-[85] grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-lime text-ink shadow-hard transition hover:scale-105 hover:bg-hotpink sm:bottom-7 sm:right-7"
    >
      <span className="absolute inset-0 -z-10 animate-pulseRing rounded-full bg-lime/60" />
      <MessageCircle className="h-6 w-6" />
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full border border-content/15 bg-surface px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider opacity-0 transition group-hover:opacity-100 lg:block">
        Chat on WhatsApp
      </span>
    </a>
  );
}
