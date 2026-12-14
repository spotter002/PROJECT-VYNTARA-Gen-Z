"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Send, X } from "lucide-react";

type Msg = { role: "user" | "bot"; text: string };

const QUICK = [
  { label: "Shop", href: "/shop" },
  { label: "Custom order", href: "/custom" },
  { label: "Track orders", href: "/account" },
  { label: "Contact", href: "/contact" },
];

export function HelpChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "bot",
      text: "Hi! I can help you find products, place a custom order, track an order, or reach the team. What do you need?",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function reply(text: string) {
    const lower = text.toLowerCase();
    if (/(hi|hello|hey)/.test(lower)) {
      return "Hey! Tell me what you're looking for — tees, hoodies, jerseys, mugs, stickers, or a custom piece.";
    }
    if (/(track|order status|my order|receipt)/.test(lower)) {
      return "You can look up your orders on the account page: /account (enter the email used at checkout).";
    }
    if (/(custom|design|logo|brand)/.test(lower)) {
      return "For custom work, use the custom order form: /custom. Send a ref or idea and we'll mock it up.";
    }
    if (/(contact|whatsapp|phone|email)/.test(lower)) {
      return "Reach us on the contact page: /contact, or WhatsApp from the button on the site.";
    }
    if (/(shipping|delivery|pickup|nairobi)/.test(lower)) {
      return "We deliver in Nairobi and offer pickup. Delivery fees show at checkout; free delivery kicks in above the threshold in settings.";
    }
    if (/(size|stock|available)/.test(lower)) {
      return "Sizes and stock are shown on each product page. If something is made to order, we'll note it there.";
    }

    // Try product search
    try {
      const res = await fetch(`/api/products?q=${encodeURIComponent(text)}&limit=4`);
      if (res.ok) {
        const data = await res.json();
        const items = data.items ?? [];
        if (items.length) {
          const links = items
            .map((p: { name: string; slug: string }) => `${p.name} — /shop/${p.slug}`)
            .join("\n");
          return `I found a few matches:\n${links}\n\nOpen any link to view details and order.`;
        }
      }
    } catch {
      // ignore
    }
    return "I couldn't find an exact match. Try browsing /shop or tell me a product name (tee, hoodie, jersey, mug, sticker).";
  }

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setLoading(true);
    const r = await reply(text);
    setMessages((m) => [...m, { role: "bot", text: r }]);
    setLoading(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open help chat"
        className="fixed bottom-24 left-4 z-[120] grid h-12 w-12 place-items-center rounded-full border-2 border-ink bg-lime text-ink shadow-hard transition hover:scale-105 sm:bottom-6 sm:left-6"
      >
        <MessageCircle className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed bottom-40 left-4 z-[120] flex w-[min(92vw,360px)] flex-col overflow-hidden rounded-chunk border border-content/20 bg-surface shadow-hard sm:bottom-20 sm:left-6">
          <div className="flex items-center justify-between border-b border-content/10 px-4 py-3">
            <p className="font-display text-sm font-bold">Vyntara help</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-full p-1 hover:bg-content/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-72 space-y-3 overflow-y-auto px-4 py-3 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`whitespace-pre-line rounded-2xl px-3 py-2 ${
                  m.role === "user"
                    ? "ml-8 bg-lime text-ink"
                    : "mr-8 bg-surface-soft text-content"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && <div className="mr-8 rounded-2xl bg-surface-soft px-3 py-2 text-content-muted">Thinking…</div>}
            <div ref={endRef} />
          </div>

          <div className="flex flex-wrap gap-2 border-t border-content/10 px-3 py-2">
            {QUICK.map((q) => (
              <Link
                key={q.href}
                href={q.href}
                onClick={() => setOpen(false)}
                className="rounded-full border border-content/15 px-3 py-1 font-mono text-[10px] uppercase tracking-widest hover:border-lime hover:text-lime"
              >
                {q.label}
              </Link>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-center gap-2 border-t border-content/10 p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything…"
              className="flex-1 rounded-full border border-content/15 bg-transparent px-4 py-2 text-sm outline-none focus:border-lime"
            />
            <button
              type="submit"
              aria-label="Send"
              className="grid h-9 w-9 place-items-center rounded-full bg-lime text-ink"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
