import { Resend } from "resend";
import { env } from "@/lib/env";
import { escapeHtml, formatKES } from "@/lib/utils";

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

function wrap(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#0B0B0F;color:#F5F3EE;font-family:Inter,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px">
    <div style="font-size:22px;font-weight:900;letter-spacing:-1px;background:#C6FF3D;color:#0B0B0F;display:inline-block;padding:8px 14px;border-radius:12px">VYNTARA</div>
    <h1 style="font-size:26px;margin:28px 0 12px;line-height:1.2">${escapeHtml(title)}</h1>
    <div style="font-size:15px;line-height:1.7;color:#d7d5cf">${body}</div>
    <p style="margin-top:32px;font-size:12px;color:#8a8892">Vyntara · Nairobi, Kenya · Made loud.</p>
  </div></body></html>`;
}

async function send(input: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}) {
  if (!resend) {
    if (env.NODE_ENV !== "production") {
      console.info(`[email:dev] "${input.subject}" → ${input.to}`);
    }
    return;
  }
  try {
    await resend.emails.send({
      from: env.EMAIL_FROM,
      to: input.to,
      subject: input.subject,
      html: input.html,
      replyTo: input.replyTo,
    });
  } catch (error) {
    console.error("[email] send failed:", (error as Error).message);
  }
}

export async function sendOrderConfirmation(order: {
  orderNumber: string;
  guestEmail?: string | null;
  total: number;
  customerName: string;
  items: { name: string; qty: number; price: number }[];
}) {
  if (!order.guestEmail) return;
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${escapeHtml(i.name)} × ${i.qty}</td><td align="right">${formatKES(
          i.price * i.qty
        )}</td></tr>`
    )
    .join("");
  await send({
    to: order.guestEmail,
    subject: `Order ${order.orderNumber} received — Vyntara`,
    html: wrap(
      "Order received 🔥",
      `<p>Hi ${escapeHtml(order.customerName)}, we've got your order and we're on it.</p>
       <table style="width:100%;border-collapse:collapse;margin:16px 0">${rows}
       <tr><td style="padding-top:12px;font-weight:700">Total</td><td align="right" style="padding-top:12px;font-weight:700">${formatKES(
         order.total
       )}</td></tr></table>
       <p>Order number: <strong>${escapeHtml(order.orderNumber)}</strong></p>`
    ),
  });
}

export async function sendOrderStatusUpdate(order: {
  orderNumber: string;
  guestEmail?: string | null;
  customerName: string;
  status: string;
}) {
  if (!order.guestEmail) return;
  await send({
    to: order.guestEmail,
    subject: `Order ${order.orderNumber} is now ${order.status.toLowerCase()}`,
    html: wrap(
      "Status update",
      `<p>Hi ${escapeHtml(order.customerName)}, your order <strong>${escapeHtml(
        order.orderNumber
      )}</strong> is now <strong>${escapeHtml(order.status)}</strong>.</p>`
    ),
  });
}

export async function sendQuoteReceived(quote: {
  name: string;
  email: string;
  serviceType: string;
  itemType: string;
  quantity: number;
  description: string;
  id: string;
}) {
  await send({
    to: quote.email,
    subject: "We got your quote request — Vyntara",
    html: wrap(
      "Quote received ✨",
      `<p>Hi ${escapeHtml(quote.name)}, we'll reach out within 24 hours.</p>
       <p>${escapeHtml(quote.serviceType)} · ${escapeHtml(quote.itemType)} · qty ${quote.quantity}</p>`
    ),
  });
  await send({
    to: env.OWNER_EMAIL,
    subject: `New quote: ${quote.serviceType} (${quote.quantity} pcs)`,
    html: wrap(
      "New quote request",
      `<p><strong>${escapeHtml(quote.name)}</strong> — ${escapeHtml(quote.email)}</p>
       <p>${escapeHtml(quote.description)}</p><p>ID: ${escapeHtml(quote.id)}</p>`
    ),
    replyTo: quote.email,
  });
}

export async function sendOwnerNewOrder(order: {
  orderNumber: string;
  customerName: string;
  guestPhone?: string | null;
  total: number;
  deliveryMethod: string;
  items: { name: string; qty: number }[];
}) {
  await send({
    to: env.OWNER_EMAIL,
    subject: `New order ${order.orderNumber} · ${formatKES(order.total)}`,
    html: wrap(
      "New order",
      `<p><strong>${escapeHtml(order.customerName)}</strong> · ${escapeHtml(
        order.guestPhone ?? ""
      )}</p>
       <p>${order.items.map((i) => `${escapeHtml(i.name)} × ${i.qty}`).join("<br/>")}</p>
       <p>${escapeHtml(order.deliveryMethod)}</p>`
    ),
  });
}

export async function sendQuoteReply(quote: {
  email: string;
  name: string;
  message: string;
}) {
  await send({
    to: quote.email,
    subject: "Your Vyntara quote",
    html: wrap("Your quote", `<p>Hi ${escapeHtml(quote.name)},</p><p>${escapeHtml(
      quote.message
    ).replace(/\n/g, "<br/>")}</p>`),
  });
}

export async function sendContactNotification(message: {
  name: string;
  email: string;
  message: string;
}) {
  await send({
    to: env.OWNER_EMAIL,
    subject: `New contact message from ${message.name}`,
    html: wrap(
      "New message",
      `<p>${escapeHtml(message.name)} — ${escapeHtml(message.email)}</p><p>${escapeHtml(
        message.message
      ).replace(/\n/g, "<br/>")}</p>`
    ),
    replyTo: message.email,
  });
}
