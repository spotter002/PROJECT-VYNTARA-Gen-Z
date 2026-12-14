import { describe, expect, it } from "vitest";
import { computeTotals, PricingError } from "@/lib/pricing";

describe("computeTotals", () => {
  it("sums line totals and adds delivery under the threshold", () => {
    const totals = computeTotals(
      [
        { unitPrice: 1200, qty: 2 },
        { unitPrice: 650, qty: 1 },
      ],
      { deliveryMethod: "DELIVERY", deliveryFee: 300, freeDeliveryFrom: 5000 }
    );
    expect(totals.subtotal).toBe(3050);
    expect(totals.deliveryFee).toBe(300);
    expect(totals.total).toBe(3350);
  });

  it("gives free delivery at or above the threshold", () => {
    const totals = computeTotals(
      [{ unitPrice: 2500, qty: 2 }],
      { deliveryMethod: "DELIVERY", deliveryFee: 300, freeDeliveryFrom: 5000 }
    );
    expect(totals.deliveryFee).toBe(0);
    expect(totals.total).toBe(5000);
  });

  it("never charges delivery on pickup", () => {
    const totals = computeTotals([{ unitPrice: 700, qty: 1 }], {
      deliveryMethod: "PICKUP",
      deliveryFee: 300,
      freeDeliveryFrom: 5000,
    });
    expect(totals.deliveryFee).toBe(0);
    expect(totals.total).toBe(700);
  });

  it("ignores non-integer prices and rejects empty carts", () => {
    expect(() => computeTotals([], { deliveryMethod: "PICKUP", deliveryFee: 0 })).toThrow(
      PricingError
    );
    expect(() =>
      computeTotals([{ unitPrice: 10.5, qty: 1 }], {
        deliveryMethod: "PICKUP",
        deliveryFee: 0,
      })
    ).toThrow(/positive integer/);
  });

  it("rejects zero and negative quantities", () => {
    expect(() =>
      computeTotals([{ unitPrice: 100, qty: 0 }], {
        deliveryMethod: "PICKUP",
        deliveryFee: 0,
      })
    ).toThrow(PricingError);
    expect(() =>
      computeTotals([{ unitPrice: 100, qty: -2 }], {
        deliveryMethod: "PICKUP",
        deliveryFee: 0,
      })
    ).toThrow(PricingError);
  });
});
