/**
 * Order pricing is ALWAYS recalculated on the server from database data.
 * This module stays pure so it can be unit tested.
 */

export type PricingLine = {
  unitPrice: number;
  qty: number;
};

export type PricingOptions = {
  deliveryMethod: "PICKUP" | "DELIVERY";
  deliveryFee: number;
  freeDeliveryFrom?: number;
};

export type Totals = {
  subtotal: number;
  deliveryFee: number;
  total: number;
};

export class PricingError extends Error {}

function assertPositiveInt(value: number, field: string) {
  if (!Number.isFinite(value) || !Number.isInteger(value) || value < 0) {
    throw new PricingError(`${field} must be a positive integer`);
  }
}

export function computeTotals(
  lines: PricingLine[],
  options: PricingOptions
): Totals {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new PricingError("Cart is empty");
  }

  const subtotal = lines.reduce((sum, line) => {
    assertPositiveInt(line.unitPrice, "unitPrice");
    if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 100) {
      throw new PricingError("Quantity must be between 1 and 100");
    }
    return sum + line.unitPrice * line.qty;
  }, 0);

  let deliveryFee = 0;
  if (options.deliveryMethod === "DELIVERY") {
    const threshold = options.freeDeliveryFrom ?? Infinity;
    deliveryFee = subtotal >= threshold ? 0 : Math.max(0, options.deliveryFee);
  }

  assertPositiveInt(subtotal, "subtotal");
  assertPositiveInt(deliveryFee, "deliveryFee");

  return { subtotal, deliveryFee, total: subtotal + deliveryFee };
}
