import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { settingsSchema } from "@/lib/validations";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";

export async function PATCH(request: Request) {
  const guard = await guardAdmin(request, ["ADMIN"]);
  if (guard.response) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON");
  }
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid settings");

  const settings = await prisma.siteSettings.upsert({
    where: { id: "main" },
    update: {
      shopName: parsed.data.shopName,
      whatsappNumber: parsed.data.whatsappNumber,
      hours: parsed.data.hours,
      freeDeliveryFrom: parsed.data.freeDeliveryFrom,
      ...(parsed.data.deliveryFeeRules
        ? { deliveryFeeRules: parsed.data.deliveryFeeRules as object }
        : {}),
      ...(parsed.data.socials ? { socials: parsed.data.socials as object } : {}),
    },
    create: {
      id: "main",
      shopName: parsed.data.shopName,
      whatsappNumber: parsed.data.whatsappNumber,
      hours: parsed.data.hours,
      freeDeliveryFrom: parsed.data.freeDeliveryFrom,
      deliveryFeeRules: (parsed.data.deliveryFeeRules ?? { base: 300 }) as object,
      socials: (parsed.data.socials ?? {}) as object,
    },
  });

  await audit({
    userId: guard.session.userId,
    action: "settings.update",
    entity: "SiteSettings",
    entityId: settings.id,
    ip: getClientIp(request),
  });

  return NextResponse.json({ settings });
}
