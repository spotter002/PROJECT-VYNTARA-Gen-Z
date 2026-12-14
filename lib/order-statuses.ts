export const ORDER_STATUSES = [
  "PENDING",
  "PAID",
  "PROCESSING",
  "READY",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
] as const;

export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatusValue, string> = {
  PENDING: "Pending payment",
  PAID: "Paid",
  PROCESSING: "In production",
  READY: "Ready",
  SHIPPED: "Shipped",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const QUOTE_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUOTED",
  "ACCEPTED",
  "DECLINED",
  "DONE",
] as const;

export type QuoteStatusValue = (typeof QUOTE_STATUSES)[number];
