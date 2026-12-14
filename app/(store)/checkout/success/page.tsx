import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { prisma } from "@/lib/db";
import { SuccessCelebration } from "@/components/checkout/SuccessCelebration";
import { formatKES } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false, follow: false },
};

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order: orderParam } = await searchParams;
  const orderNumber = orderParam?.slice(0, 40);

  const order = orderNumber
    ? await prisma.order
        .findUnique({
          where: { orderNumber },
          include: {
            items: true,
            payments: { orderBy: { createdAt: "desc" }, take: 1 },
          },
        })
        .catch(() => null)
    : null;

  const paid = order?.status !== "PENDING" && order?.status !== "CANCELLED";

  return (
    <div className="container-x py-10 pb-24 sm:py-16">
      <SuccessCelebration orderNumber={orderNumber ?? "—"} paid={Boolean(paid)} />

      {order && (
        <div className="mx-auto mt-12 max-w-2xl space-y-5">
          <div className="rounded-chunk border border-content/15 bg-surface-soft p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">Order summary</h2>
              <span
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-wider ${
                  order.status === "PAID" || order.payments[0]?.status === "SUCCESS"
                    ? "border-lime text-lime"
                    : "border-hotpink text-hotpink"
                }`}
              >
                {order.payments[0]?.status === "SUCCESS" ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <Clock className="h-3 w-3" />
                )}
                {order.payments[0]?.status ?? order.status}
              </span>
            </div>

            <ul className="mt-4 divide-y divide-content/10 text-sm">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 py-2.5">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    {item.customizationNote && (
                      <p className="text-[11px] text-content-muted">{item.customizationNote}</p>
                    )}
                  </div>
                  <div className="shrink-0 text-right font-mono text-xs">
                    <p>×{item.qty}</p>
                    <p className="text-content-muted">{formatKES(item.price * item.qty)}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-1.5 border-t border-content/10 pt-3 text-sm">
              <div className="flex justify-between text-content-muted">
                <span>Subtotal</span>
                <span className="font-mono">{formatKES(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-content-muted">
                <span>Delivery ({order.deliveryMethod.toLowerCase()})</span>
                <span className="font-mono">
                  {order.deliveryFee === 0 ? "Free" : formatKES(order.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between pt-1 font-display text-base font-bold">
                <span>Total</span>
                <span className="font-mono">{formatKES(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-chunk border border-content/15 p-5 text-sm text-content-muted">
            <p className="font-display text-sm font-bold text-content">What happens next</p>
            <p className="mt-2">
              We press, pack and message you when it's ready.
              {order.deliveryMethod === "DELIVERY"
                ? " Delivery within Nairobi is same-week."
                : " Pickup is at our Ngong Road studio, Mon–Sat."}
            </p>
            <Link href="/contact" className="mt-3 inline-block text-lime underline">
              Questions? Talk to us
            </Link>
          </div>
        </div>
      )}

      {!order && orderNumber && (
        <p className="mx-auto mt-10 max-w-md text-center text-sm text-content-muted">
          We couldn't find that order in this browser session. If you just paid, check your
          email or{" "}
          <Link href="/contact" className="text-lime underline">
            contact us
          </Link>
          .
        </p>
      )}
    </div>
  );
}
