"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, Search } from "lucide-react";

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: { name: string; qty: number; price: number }[];
  paymentStatus: string | null;
};

export default function AccountPage() {
  const [email, setEmail] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("vyntara_recent");
      if (raw) setRecent(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(`/api/orders/lookup?email=${encodeURIComponent(email.trim())}`);
      const data = await res.json();
      setOrders(data.items ?? []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="container-x py-10 sm:py-16">
      <p className="label-mono text-lime">Account</p>
      <h1 className="display mt-2 text-4xl sm:text-6xl">Your orders.</h1>
      <p className="mt-3 max-w-[46ch] text-sm text-content-muted">
        Enter the email used at checkout to view your order history and status.
      </p>

      <form onSubmit={lookup} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="flex-1 rounded-full border border-content/15 bg-transparent px-5 py-3 text-sm outline-none focus:border-lime"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-lime px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink disabled:opacity-60"
        >
          <Search className="h-4 w-4" />
          {loading ? "Looking…" : "Find orders"}
        </button>
      </form>

      {searched && !loading && orders.length === 0 && (
        <p className="mt-6 text-sm text-content-muted">No orders found for that email.</p>
      )}

      <div className="mt-8 space-y-4">
        {orders.map((order) => (
          <article
            key={order.id}
            className="rounded-chunk border border-content/15 bg-surface-soft p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-display text-lg font-bold">{order.orderNumber}</p>
              <span className="rounded-full border border-content/15 px-3 py-1 font-mono text-[10px] uppercase tracking-widest">
                {order.status}
              </span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-content-muted">
              {new Date(order.createdAt).toLocaleString()} · Payment: {order.paymentStatus ?? "n/a"}
            </p>
            <ul className="mt-3 space-y-1 text-sm">
              {order.items.map((item, i) => (
                <li key={i} className="flex justify-between gap-4">
                  <span>
                    {item.name} × {item.qty}
                  </span>
                  <span className="font-mono text-xs">KES {item.price * item.qty}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-content/10 pt-3 text-right font-display text-base font-bold">
              Total KES {order.total}
            </p>
          </article>
        ))}
      </div>

      {recent.length > 0 && (
        <div className="mt-10">
          <h2 className="font-display text-xl font-bold">Recent activity</h2>
          <ul className="mt-3 space-y-2 text-sm text-content-muted">
            {recent.map((item, i) => (
              <li key={i} className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-10">
        <Link href="/shop" className="btn-primary">
          Continue shopping
        </Link>
      </div>
    </section>
  );
}
