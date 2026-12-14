"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, type OrderStatusValue } from "@/lib/order-statuses";

export function OrderStatusSelect({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState<OrderStatusValue>(status as OrderStatusValue);
  const [saving, setSaving] = useState(false);

  async function update(next: OrderStatusValue) {
    const previous = value;
    setValue(next);
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not update status");
      toast.success(`Status set to ${ORDER_STATUS_LABELS[next]}`, {
        description: "The customer has been emailed.",
      });
      router.refresh();
    } catch (error) {
      setValue(previous);
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <label className="inline-flex items-center gap-2">
      <span className="sr-only">Order status</span>
      <select
        value={value}
        disabled={saving}
        onChange={(event) => update(event.target.value as OrderStatusValue)}
        className="rounded-full border border-content/15 bg-surface-soft px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider outline-none focus:border-lime disabled:opacity-60"
      >
        {ORDER_STATUSES.map((statusOption) => (
          <option key={statusOption} value={statusOption}>
            {ORDER_STATUS_LABELS[statusOption]}
          </option>
        ))}
      </select>
    </label>
  );
}
