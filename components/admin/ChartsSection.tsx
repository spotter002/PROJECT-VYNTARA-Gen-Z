"use client";

import dynamic from "next/dynamic";

const RevenueChart = dynamic(
  () => import("@/components/admin/DashboardCharts").then((module) => module.RevenueChart),
  {
    ssr: false,
    loading: () => <div className="skeleton h-64 w-full rounded-xl" />,
  }
);

const StatusChart = dynamic(
  () => import("@/components/admin/DashboardCharts").then((module) => module.StatusChart),
  {
    ssr: false,
    loading: () => <div className="skeleton h-64 w-full rounded-xl" />,
  }
);

export function ChartsSection({
  revenue,
  statuses,
}: {
  revenue: { label: string; revenue: number }[];
  statuses: { status: string; full: string; count: number }[];
}) {
  return (
    <div className="mt-5 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
      <section className="rounded-chunk border border-content/10 bg-surface-soft p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-bold">Revenue · 14 days</h2>
          <span className="font-mono text-[9px] uppercase tracking-wider text-content-muted">
            Excludes pending/cancelled
          </span>
        </div>
        <RevenueChart data={revenue} />
      </section>

      <section className="rounded-chunk border border-content/10 bg-surface-soft p-4">
        <h2 className="mb-3 font-display text-base font-bold">Orders by status</h2>
        <StatusChart data={statuses} />
      </section>
    </div>
  );
}
