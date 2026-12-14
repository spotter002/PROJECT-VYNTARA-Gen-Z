import { NextResponse } from "next/server";
import { requireRole, type AppRole, type AdminSession } from "@/lib/guards";
import { isSameOrigin, sameOriginError } from "@/lib/security";

export async function guardAdmin(
  request: Request,
  roles: AppRole[] = ["ADMIN", "STAFF"]
): Promise<
  { session: AdminSession; response: null } | { session: null; response: NextResponse }
> {
  if (request.method !== "GET" && !isSameOrigin(request)) {
    return { session: null, response: sameOriginError() };
  }
  return requireRole(roles);
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}
