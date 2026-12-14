import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Failure = { ok: boolean; error?: string; code?: string };

function describe(cause: unknown): Failure {
  if (cause instanceof Error) {
    const raw = (cause as unknown as { code?: unknown }).code;
    const code = typeof raw === "string" ? raw : undefined;
    return { ok: false, error: cause.message, code };
  }
  return { ok: false, error: String(cause) };
}

export async function GET() {
  const env = {
    DATABASE_URL: Boolean(process.env.DATABASE_URL),
    AUTH_SECRET: Boolean(process.env.AUTH_SECRET),
    NEXT_PUBLIC_APP_URL: Boolean(process.env.NEXT_PUBLIC_APP_URL),
  };

  let database: Failure = { ok: true };
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (cause) {
    database = describe(cause);
  }

  return NextResponse.json(
    {
      ok: database.ok,
      checkedAt: new Date().toISOString(),
      app: { ok: true },
      database,
      env,
    },
    { headers: { "cache-control": "no-store" } }
  );
}
