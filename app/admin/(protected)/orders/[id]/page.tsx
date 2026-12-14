import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MessageCircle, Printer } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatKES, whatsappLink } from "@/lib/utils";
import { OrderStatusSelect } from "@/components/admin/OrderStatusSelect";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, payments: { orderBy: { createdAt: "desc" } } },
  });
  if (!order) notFound();

  const address = (order.address as Record<string, string> | null) ?? null;

  return (
    <div>
      <Link href="/admin/orders" className="mb-3 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-content-muted hover:text-lime">
        <ChevronLeft className="h-3 w-3" /> Orders
      </Link>

      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-content-muted">Order</p>
          <h1 className="display text-4xl">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-content-muted">
            Placed{" "}
            {order.createdAt.toLocaleString("en-KE", {
              dateStyle: "medium",
              timeStyle: "short",
            })}{" "}
            · {order.deliveryMethod.toLowerCase()}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusSelect orderId={order.id} status={order.status} />
          <Link href={`/admin/orders/${order.id}/invoice`} className="btn-outline !px-3 !py-2 text-[9px]">
            <Printer className="h-3 w-3" /> Invoice
          </Link>
          <a
            href={whatsappLink(
              order.guestPhone ?? "254712345678",
              `Hi ${order.customerName}, this is Vyntara about order ${order.orderNumber}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline !px-3 !py-2 text-[9px]"
          >
            <MessageCircle className="h-3 w-3" /> WhatsApp
          </a>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <section className="rounded-chunk border border-content/10 bg-surface-soft p-4">
            <h2 className="font-display text-base font-bold">Items ({order.items.length})</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="font-mono text-[9px] uppercase tracking-wider text-content-muted">
                  <tr>
                    <th className="py-2">Item</th>
                    <th className="py-2">Qty</th>
                    <th className="py-2">Price</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-content/10">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5">
                        <p>{item.name}</p>
                        {item.customizationNote && (
                          <p className="text-[10px] text-hotpink">Custom: {item.customizationNote}</p>
                        )}
                      </td>
                      <td className="py-2.5 font-mono text-xs">×{item.qty}</td>
                      <td className="py-2.5 font-mono text-xs">{formatKES(item.price)}</td>
                      <td className="py-2.5 text-right font-mono text-xs">
                        {formatKES(item.price * item.qty)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 ml-auto max-w-xs space-y-1 border-t border-content/10 pt-3 text-sm">
              <div className="flex justify-between text-content-muted">
                <span>Subtotal</span>
                <span className="font-mono">{formatKES(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-content-muted">
                <span>Delivery</span>
                <span className="font-mono">{formatKES(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-display font-bold">
                <span>Total</span>
                <span className="font-mono">{formatKES(order.total)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-chunk border border-content/10 bg-surface-soft p-4">
            <h2 className="font-display text-base font-bold">Payments</h2>
            <ul className="mt-3 divide-y divide-content/10 text-sm">
              {order.payments.map((payment) => (
                <li key={payment.id} className="flex justify-between gap-2 py-2">
                  <div>
                    <p className="font-mono text-xs">
                      {payment.provider} · {payment.status}
                    </p>
                    <p className="text-[10px] text-content-muted">
                      {payment.mpesaReceipt ? `Receipt ${payment.mpesaReceipt}` : payment.reference}
                    </p>
                  </div>
                  <p className="font-mono text-xs">{formatKES(payment.amount)}</p>
                </li>
              ))}
              {order.payments.length === 0 && (
                <li className="py-3 text-content-muted">No payment records.</li>
              )}
            </ul>
          </section>

          {order.notes && (
            <section className="rounded-chunk border border-content/10 bg-surface-soft p-4 text-sm">
              <h2 className="font-display text-base font-bold">Internal notes</h2>
              <p className="mt-2 whitespace-pre-line text-content-muted">{order.notes}</p>
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <section className="rounded-chunk border border-content/10 bg-surface-soft p-4 text-sm">
            <h2 className="font-display text-base font-bold">Customer</h2>
            <dl className="mt-3 space-y-2">
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-wider text-content-muted">Name</dt>
                <dd>{order.customerName}</dd>
              </div>
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-wider text-content-muted">Phone</dt>
                <dd className="font-mono text-xs">{order.guestPhone}</dd>
              </div>
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-wider text-content-muted">Email</dt>
                <dd className="break-all text-xs">{order.guestEmail}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-chunk border border-content/10 bg-surface-soft p-4 text-sm">
            <h2 className="font-display text-base font-bold">
              {order.deliveryMethod === "DELIVERY" ? "Delivery address" : "Pickup"}
            </h2>
            {order.deliveryMethod === "DELIVERY" && address ? (
              <p className="mt-2 text-content-muted">
                {address.street}
                <br />
                {address.area}, {address.city}
                {address.notes && <><br />{address.notes}</>}
              </p>
            ) : (
              <p className="mt-2 text-content-muted">Collect at the Ngong Road studio.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
