import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/utils";
import { OrderStatusSelect } from "@/components/admin/OrderStatusSelect";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, type OrderStatusValue } from "@/lib/order-statuses";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const status = ORDER_STATUSES.includes(sp.status as OrderStatusValue)
    ? (sp.status as OrderStatusValue)
    : undefined;
  const q = sp.q?.trim();

  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { orderNumber: { contains: q, mode: "insensitive" } },
            { customerName: { contains: q, mode: "insensitive" } },
            { guestEmail: { contains: q, mode: "insensitive" } },
            { guestPhone: { contains: q } },
          ],
        }
      : {}),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { items: true, payments: { take: 1, orderBy: { createdAt: "desc" } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.order.count({ where }),
  ]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <header className="mb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-content-muted">Fulfilment</p>
        <h1 className="display mt-1 text-4xl sm:text-5xl">Orders.</h1>
        <p className="mt-1 text-sm text-content-muted">{total} orders · status changes email the customer.</p>
      </header>

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        <Link href="/admin/orders" className={`chip ${!status ? "chip-active" : ""}`}>All</Link>
        {ORDER_STATUSES.map((option) => (
          <Link
            key={option}
            href={`/admin/orders?status=${option}`}
            className={`chip ${status === option ? "chip-active" : ""}`}
          >
            {ORDER_STATUS_LABELS[option]}
          </Link>
        ))}
        <form action="/admin/orders" className="ml-auto flex gap-1.5">
          {status && <input type="hidden" name="status" value={status} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="Order no, name, phone…"
            aria-label="Search orders"
            className="field max-w-[220px] !py-2 text-xs"
          />
          <button type="submit" className="btn-outline !px-3 !py-2 text-[9px]">Search</button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-chunk border border-content/10 bg-surface-soft">
        <table className="w-full min-w-[780px] text-left text-sm">
          <caption className="sr-only">Orders</caption>
          <thead className="border-b border-content/10 font-mono text-[9px] uppercase tracking-wider text-content-muted">
            <tr>
              <th className="p-3">Order</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Items</th>
              <th className="p-3">Total</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Status</th>
              <th className="p-3">Placed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-content/10">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-content/5">
                <td className="p-3">
                  <Link href={`/admin/orders/${order.id}`} className="font-mono text-xs hover:text-lime">
                    {order.orderNumber}
                  </Link>
                </td>
                <td className="p-3">
                  <p className="font-medium">{order.customerName}</p>
                  <p className="text-[10px] text-content-muted">{order.guestPhone}</p>
                </td>
                <td className="p-3 text-xs text-content-muted">
                  {order.items.reduce((sum, item) => sum + item.qty, 0)} pcs
                </td>
                <td className="p-3 font-mono text-xs">{formatKES(order.total)}</td>
                <td className="p-3">
                  <span
                    className={`font-mono text-[9px] uppercase tracking-wider ${
                      order.payments[0]?.status === "SUCCESS" ? "text-lime" : "text-hotpink"
                    }`}
                  >
                    {order.payments[0]?.provider ?? "—"} · {order.payments[0]?.status ?? "—"}
                  </span>
                </td>
                <td className="p-3">
                  <OrderStatusSelect orderId={order.id} status={order.status} />
                </td>
                <td className="p-3 text-[10px] text-content-muted">
                  {order.createdAt.toLocaleDateString("en-KE", {
                    day: "numeric",
                    month: "short",
                  })}
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-sm text-content-muted">
                  No orders match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {Array.from({ length: pages }).map((_, index) => {
            const search = new URLSearchParams();
            if (status) search.set("status", status);
            if (q) search.set("q", q);
            search.set("page", String(index + 1));
            return (
              <Link
                key={index}
                href={`/admin/orders?${search.toString()}`}
                className={`grid h-8 w-8 place-items-center rounded-full border font-mono text-[10px] ${
                  page === index + 1 ? "border-lime bg-lime text-ink" : "border-content/15"
                }`}
              >
                {index + 1}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
