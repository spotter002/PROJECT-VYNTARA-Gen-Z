import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { quoteUpdateSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await guardAdmin(request);
  if (guard.response) return guard.response;

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON");
  }
  const parsed = quoteUpdateSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid update");

  try {
    const quote = await prisma.quoteRequest.update({
      where: { id: id },
      data: parsed.data,
    });
    await audit({
      userId: guard.session.userId,
      action: "quote.update",
      entity: "QuoteRequest",
      entityId: quote.id,
      meta: parsed.data,
      ip: getClientIp(request),
    });
    return NextResponse.json({ quote });
  } catch {
    return jsonError("Quote not found", 404);
  }
}
