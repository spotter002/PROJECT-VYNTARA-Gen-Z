import Link from "next/link";
import { prisma } from "@/lib/db";
import { StatCards } from "@/components/admin/StatCards";
import { ChartsSection } from "@/components/admin/ChartsSection";
import { formatKES } from "@/lib/utils";

export const dynamic = "force-dynamic";

function startOf(daysAgo = 0) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return date;
}

export default async function AdminDashboard() {
  const weekStart = new Date(Date.now() - 7 * 86400000);
  const monthStart = new Date(Date.now() - 30 * 86400000);

  const [todayAgg, weekAgg, monthAgg, statusGroups, pendingOrders, newQuotes, lowStock, recentOrders, recentQuotes, dailyOrders] =
    await Promise.all([
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { notIn: ["PENDING", "CANCELLED"] }, createdAt: { gte: startOf() } },
      }),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { notIn: ["PENDING", "CANCELLED"] }, createdAt: { gte: weekStart } },
      }),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { notIn: ["PENDING", "CANCELLED"] }, createdAt: { gte: monthStart } },
      }),
      prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.quoteRequest.count({ where: { status: "NEW" } }),
      prisma.productVariant.count({ where: { stock: { lte: 5 } } }),
      prisma.order.findMany({ take: 6, orderBy: { createdAt: "desc" }, include: { items: true } }),
      prisma.quoteRequest.findMany({ take: 4, orderBy: { createdAt: "desc" } }),
      prisma.order.findMany({
        where: { createdAt: { gte: startOf(13) } },
        select: { createdAt: true, total: true, status: true },
      }),
    ]);

  const dailyRevenue = Array.from({ length: 14 }).map((_, index) => {
    const date = startOf(13 - index);
    const next = new Date(date);
    next.setDate(next.getDate() + 1);
    const revenue = dailyOrders
      .filter(
        (order) =>
          order.createdAt >= date &&
          order.createdAt < next &&
          order.status !== "PENDING" &&
          order.status !== "CANCELLED"
      )
      .reduce((sum, order) => sum + order.total, 0);
    return {
      label: date.toLocaleDateString("en-KE", { day: "numeric", month: "short" }),
      revenue,
    };
  });

  const STATUS_LABELS: Record<string, string> = {
    PENDING: "PEND",
    PAID: "PAID",
    PROCESSING: "PROC",
    READY: "READY",
    SHIPPED: "SHIP",
    COMPLETED: "DONE",
    CANCELLED: "VOID",
  };
  const statuses = ["PENDING", "PAID", "PROCESSING", "READY", "SHIPPED", "COMPLETED", "CANCELLED"].map(
    (status) => ({
      status: STATUS_LABELS[status],
      full: status,
      count: statusGroups.find((group) => group.status === status)?._count._all ?? 0,
    })
  );

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-content-muted">
            Studio overview
          </p>
          <h1 className="display mt-1 text-4xl sm:text-5xl">Today's press.</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/products/new" className="btn-primary !py-2.5 text-[10px]">
            + Add product
          </Link>
          <Link href="/admin/quotes" className="btn-outline !py-2.5 text-[10px]">
            Quotes ({newQuotes})
          </Link>
        </div>
      </header>

      <StatCards
        values={{
          today: todayAgg._sum.total ?? 0,
          week: weekAgg._sum.total ?? 0,
          month: monthAgg._sum.total ?? 0,
          pending: pendingOrders,
          quotes: newQuotes,
          lowStock,
        }}
      />

      <ChartsSection revenue={dailyRevenue} statuses={statuses} />

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className="rounded-chunk border border-content/10 bg-surface-soft p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Recent orders</h2>
            <Link href="/admin/orders" className="font-mono text-[9px] uppercase tracking-wider text-lime">
              All orders
            </Link>
          </div>
          <ul className="divide-y divide-content/10">
            {recentOrders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-lime"
                >
                  <span>
                    <span className="font-mono text-xs">{order.orderNumber}</span>
                    <span className="ml-2 text-content-muted">{order.customerName}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="rounded-full border border-content/15 px-2 py-0.5 font-mono text-[8px] uppercase tracking-wider">
                      {order.status}
                    </span>
                    <span className="font-mono text-xs">{formatKES(order.total)}</span>
                  </span>
                </Link>
              </li>
            ))}
            {recentOrders.length === 0 && (
              <li className="py-4 text-sm text-content-muted">No orders yet.</li>
            )}
          </ul>
        </section>

        <section className="rounded-chunk border border-content/10 bg-surface-soft p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Quote inbox</h2>
            <Link href="/admin/quotes" className="font-mono text-[9px] uppercase tracking-wider text-lime">
              Kanban
            </Link>
          </div>
          <ul className="divide-y divide-content/10">
            {recentQuotes.map((quote) => (
              <li key={quote.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{quote.name}</span>
                  <span className="truncate text-xs text-content-muted">
                    {quote.serviceType} · {quote.quantity} pcs
                  </span>
                </span>
                <span className="shrink-0 rounded-full border border-content/15 px-2 py-0.5 font-mono text-[8px] uppercase tracking-wider">
                  {quote.status}
                </span>
              </li>
            ))}
            {recentQuotes.length === 0 && (
              <li className="py-4 text-sm text-content-muted">No quote requests yet.</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
