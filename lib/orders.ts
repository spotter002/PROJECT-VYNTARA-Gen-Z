import type { z } from "zod";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { getSiteSettings } from "@/lib/settings";
import { computeTotals } from "@/lib/pricing";
import { generateOrderNumber } from "@/lib/utils";
import type { checkoutSchema } from "@/lib/validations";

type CheckoutInput = z.infer<typeof checkoutSchema>;

export class OrderError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export type CreatedOrder = Awaited<ReturnType<typeof createOrder>>;

/**
 * Creates an order from cart references. Prices, stock and delivery fees are
 * read from the database — client-supplied amounts are never trusted.
 */
export async function createOrder(input: CheckoutInput) {
  const productIds = [...new Set(input.items.map((item) => item.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true, isArchived: false },
    include: { variants: true },
  });

  if (products.length !== productIds.length) {
    throw new OrderError("One or more items are no longer available");
  }

  const lines: {
    productId: string;
    variantId: string | null;
    name: string;
    price: number;
    qty: number;
    customizationNote?: string;
    variant?: { id: string; stock: number };
  }[] = [];

  for (const item of input.items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) throw new OrderError("Product unavailable");
    if (product.stockStatus === "OUT_OF_STOCK") {
      throw new OrderError(`${product.name} is out of stock`);
    }

    let variant: (typeof product.variants)[number] | undefined;
    if (item.variantId) {
      variant = product.variants.find((v) => v.id === item.variantId);
      if (!variant) throw new OrderError("Selected variant is unavailable");
    } else if (product.variants.length > 0) {
      throw new OrderError(`Choose a size/colour for ${product.name}`);
    }

    if (variant && variant.stock < item.qty) {
      throw new OrderError(
        `Only ${variant.stock} left of ${product.name} (${variant.size ?? ""}${
          variant.color ? ` / ${variant.color}` : ""
        })`
      );
    }

    lines.push({
      productId: product.id,
      variantId: variant?.id ?? null,
      name: product.name,
      price: variant?.price ?? product.basePrice,
      qty: item.qty,
      customizationNote: item.customizationNote?.trim() || undefined,
      variant: variant ? { id: variant.id, stock: variant.stock } : undefined,
    });
  }

  const settings = await getSiteSettings();
  const settingsFee = Number(settings.deliveryFeeRules?.base);
  const deliveryFee = Number.isFinite(settingsFee) ? settingsFee : env.DELIVERY_FEE;

  const totals = computeTotals(
    lines.map((line) => ({ unitPrice: line.price, qty: line.qty })),
    {
      deliveryMethod: input.deliveryMethod,
      deliveryFee,
      freeDeliveryFrom: settings.freeDeliveryFrom,
    }
  );

  const orderNumber = generateOrderNumber();

  const order = await prisma.$transaction(async (tx) => {
    // Conditional stock decrement prevents overselling under concurrency.
    for (const line of lines) {
      if (!line.variant) continue;
      const updated = await tx.productVariant.updateMany({
        where: { id: line.variant.id, stock: { gte: line.qty } },
        data: { stock: { decrement: line.qty } },
      });
      if (updated.count !== 1) {
        throw new OrderError("Stock changed while checking out. Please retry.");
      }
    }

    const created = await tx.order.create({
      data: {
        orderNumber,
        guestEmail: input.email,
        guestPhone: input.phone,
        customerName: input.customerName,
        status: "PENDING",
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        total: totals.total,
        deliveryMethod: input.deliveryMethod,
        address:
          input.deliveryMethod === "DELIVERY"
            ? {
                street: input.address?.street ?? "",
                area: input.address?.area ?? "",
                city: input.address?.city ?? "Nairobi",
                notes: input.address?.notes ?? "",
              }
            : undefined,
        notes: input.notes,
        items: {
          create: lines.map((line) => ({
            productId: line.productId,
            variantId: line.variantId,
            name: line.name,
            price: line.price,
            qty: line.qty,
            customizationNote: line.customizationNote,
          })),
        },
        payments: {
          create: {
            provider: input.paymentProvider,
            status: "PENDING",
            amount: totals.total,
            reference: orderNumber,
          },
        },
      },
      include: { items: true, payments: true },
    });
    return created;
  });

  return order;
}
