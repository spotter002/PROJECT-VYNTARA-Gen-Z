import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatKES } from "@/lib/utils";
import { PrintButton } from "@/components/admin/PrintButton";

export const dynamic = "force-dynamic";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, payments: { take: 1, orderBy: { createdAt: "desc" } } },
  });
  if (!order) notFound();

  const address = (order.address as Record<string, string> | null) ?? null;

  return (
    <div className="mx-auto max-w-2xl bg-white p-8 text-black print:max-w-none print:p-0">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-3xl font-black tracking-tight">VYNTARA</p>
          <p className="text-xs">Ngong Road, Nairobi · +254 712 345 678</p>
          <p className="text-xs">hello@vyntara.co.ke</p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-widest text-gray-500">Invoice / Job ticket</p>
          <p className="font-mono text-lg font-bold">{order.orderNumber}</p>
          <p className="text-xs">{order.createdAt.toLocaleDateString("en-KE")}</p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 border-y border-black/20 py-3 text-xs">
        <div>
          <p className="font-bold uppercase tracking-wider text-gray-500">Bill to</p>
          <p className="mt-1 font-semibold">{order.customerName}</p>
          <p>{order.guestPhone}</p>
          <p>{order.guestEmail}</p>
        </div>
        <div>
          <p className="font-bold uppercase tracking-wider text-gray-500">
            {order.deliveryMethod === "DELIVERY" ? "Deliver to" : "Pickup"}
          </p>
          {order.deliveryMethod === "DELIVERY" && address ? (
            <p className="mt-1">
              {address.street}, {address.area}, {address.city}
            </p>
          ) : (
            <p className="mt-1">Vyntara studio, Ngong Road</p>
          )}
          <p className="mt-1">Status: {order.status}</p>
        </div>
      </div>

      <table className="w-full text-left text-xs">
        <thead className="border-b border-black/30">
          <tr>
            <th className="py-2">Description</th>
            <th className="py-2">Qty</th>
            <th className="py-2">Unit</th>
            <th className="py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.id} className="border-b border-black/10">
              <td className="py-2">
                {item.name}
                {item.customizationNote && (
                  <span className="block text-[10px] text-gray-500">{item.customizationNote}</span>
                )}
              </td>
              <td className="py-2">{item.qty}</td>
              <td className="py-2 font-mono">{formatKES(item.price)}</td>
              <td className="py-2 text-right font-mono">{formatKES(item.price * item.qty)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3} className="pt-3 text-right">Subtotal</td>
            <td className="pt-3 text-right font-mono">{formatKES(order.subtotal)}</td>
          </tr>
          <tr>
            <td colSpan={3} className="text-right">Delivery</td>
            <td className="text-right font-mono">{formatKES(order.deliveryFee)}</td>
          </tr>
          <tr>
            <td colSpan={3} className="pt-2 text-right text-sm font-bold">TOTAL</td>
            <td className="pt-2 text-right text-sm font-black">{formatKES(order.total)}</td>
          </tr>
        </tfoot>
      </table>

      <div className="mt-8 border-t border-black/20 pt-3 text-[10px] text-gray-500">
        <p>
          Payment: {order.payments[0]?.provider ?? "—"} · {order.payments[0]?.status ?? "—"}
          {order.payments[0]?.mpesaReceipt ? ` · Receipt ${order.payments[0].mpesaReceipt}` : ""}
        </p>
        <p className="mt-1">
          Job notes: {order.notes || "Press as approved. Quality check before packing."}
        </p>
        <p className="mt-3">Thank you for getting loud with Vyntara.</p>
      </div>

      <div className="mt-6 print:hidden">
        <PrintButton />
      </div>
    </div>
  );
}
