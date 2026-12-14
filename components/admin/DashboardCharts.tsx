"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "#FF3D9A",
  PAID: "#C6FF3D",
  PROCESSING: "#7B5CFF",
  READY: "#4ADE80",
  SHIPPED: "#38BDF8",
  COMPLETED: "#A3E635",
  CANCELLED: "#6B7280",
};

export function RevenueChart({
  data,
}: {
  data: { label: string; revenue: number }[];
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C6FF3D" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#C6FF3D" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(160,160,170,0.15)" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#8a8892" }} stroke="rgba(160,160,170,0.3)" />
          <YAxis tick={{ fontSize: 10, fill: "#8a8892" }} stroke="rgba(160,160,170,0.3)" />
          <Tooltip
            contentStyle={{
              background: "#14141B",
              border: "1px solid rgba(198,255,61,.35)",
              borderRadius: 12,
              fontSize: 12,
            }}
            formatter={(value: number) => [`KES ${value.toLocaleString("en-KE")}`, "Revenue"]}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#C6FF3D"
            strokeWidth={2.5}
            fill="url(#revenue)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusChart({ data }: { data: { status: string; count: number }[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -6, bottom: 0 }}>
          <CartesianGrid stroke="rgba(160,160,170,0.15)" vertical={false} />
          <XAxis dataKey="status" tick={{ fontSize: 9, fill: "#8a8892" }} stroke="rgba(160,160,170,0.3)" />
          <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#8a8892" }} stroke="rgba(160,160,170,0.3)" />
          <Tooltip
            contentStyle={{
              background: "#14141B",
              border: "1px solid rgba(198,255,61,.35)",
              borderRadius: 12,
              fontSize: 12,
            }}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? "#C6FF3D"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
