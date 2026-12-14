import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { analyticsSchema } from "@/lib/validations";
import { rateLimit, rateLimitKey } from "@/lib/rate-limit";
import { isSameOrigin, sameOriginError } from "@/lib/security";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return sameOriginError();
  const limit = await rateLimit(rateLimitKey("analytics", request), 60, 60_000);
  if (!limit.success) return NextResponse.json({ ok: false }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const parsed = analyticsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  try {
    await prisma.analyticsEvent.create({
      data: {
        name: parsed.data.name,
        path: parsed.data.path,
        properties: parsed.data.properties as object | undefined,
        sessionId: parsed.data.sessionId,
      },
    });
  } catch {
    // analytics must never break a page
  }
  return NextResponse.json({ ok: true });
}
