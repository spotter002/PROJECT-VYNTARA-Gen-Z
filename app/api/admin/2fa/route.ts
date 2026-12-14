import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { authenticator } from "otplib";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";

export async function POST(request: Request) {
  const guard = await guardAdmin(request, ["ADMIN"]);
  if (guard.response) return guard.response;

  let body: { action?: string; secret?: string; code?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError("Invalid JSON");
  }

  if (body.action === "setup") {
    const secret = authenticator.generateSecret();
    const uri = authenticator.keyuri(guard.session.email, "Vyntara Admin", secret);
    const qr = await QRCode.toDataURL(uri, { margin: 1, width: 220 });
    return NextResponse.json({ secret, qr });
  }

  if (body.action === "enable") {
    if (!body.secret || !body.code) return jsonError("Secret and code required");
    if (!/^\d{6}$/.test(body.code)) return jsonError("Enter the 6-digit code");
    if (!authenticator.check(body.code, body.secret)) return jsonError("Code is incorrect");

    await prisma.user.update({
      where: { id: guard.session.userId },
      data: { totpSecret: body.secret, totpEnabled: true },
    });
    await audit({
      userId: guard.session.userId,
      action: "2fa.enable",
      entity: "User",
      entityId: guard.session.userId,
      ip: getClientIp(request),
    });
    return NextResponse.json({ enabled: true });
  }

  if (body.action === "disable") {
    await prisma.user.update({
      where: { id: guard.session.userId },
      data: { totpEnabled: false, totpSecret: null },
    });
    await audit({
      userId: guard.session.userId,
      action: "2fa.disable",
      entity: "User",
      entityId: guard.session.userId,
      ip: getClientIp(request),
    });
    return NextResponse.json({ enabled: false });
  }

  return jsonError("Unknown action");
}
