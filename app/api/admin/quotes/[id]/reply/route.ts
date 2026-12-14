import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";
import { sendQuoteReply } from "@/lib/email";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await guardAdmin(request);
  if (guard.response) return guard.response;

  const { id } = await params;

  let body: { message?: string };
  try {
    body = (await request.json()) as { message?: string };
  } catch {
    return jsonError("Invalid JSON");
  }
  const message = body.message?.trim();
  if (!message || message.length < 5) return jsonError("Write a reply message");

  const quote = await prisma.quoteRequest.findUnique({ where: { id: id } });
  if (!quote) return jsonError("Quote not found", 404);

  await sendQuoteReply({ email: quote.email, name: quote.name, message });
  await prisma.quoteRequest.update({
    where: { id: quote.id },
    data: {
      status: quote.status === "NEW" ? "CONTACTED" : quote.status,
      adminNotes: `${quote.adminNotes ?? ""}\nReply sent ${new Date().toISOString()}: ${message}`.trim(),
    },
  });

  await audit({
    userId: guard.session.userId,
    action: "quote.reply",
    entity: "QuoteRequest",
    entityId: quote.id,
    ip: getClientIp(request),
  });

  return NextResponse.json({ sent: true });
}
