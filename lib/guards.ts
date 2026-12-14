import { NextResponse } from "next/server";
import { auth } from "@/auth";

export type AppRole = "ADMIN" | "STAFF" | "CUSTOMER";

export type AdminSession = {
  userId: string;
  email: string;
  name?: string | null;
  role: AppRole;
};

export async function getSession() {
  try {
    return await auth();
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const session = await getSession();
  if (!session?.user?.id) return null;
  if (session.user.role !== "ADMIN" && session.user.role !== "STAFF") return null;
  return {
    userId: session.user.id,
    email: session.user.email ?? "",
    name: session.user.name,
    role: session.user.role,
  };
}

/** Per-handler guard. Returns a 401/403 response when the caller is not allowed. */
export async function requireRole(
  roles: AppRole[] = ["ADMIN", "STAFF"]
): Promise<
  { session: AdminSession; response: null } | { session: null; response: NextResponse }
> {
  const session = await getSession();
  if (!session?.user?.id) {
    return {
      session: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (!roles.includes(session.user.role as AppRole)) {
    return {
      session: null,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return {
    session: {
      userId: session.user.id,
      email: session.user.email ?? "",
      name: session.user.name,
      role: session.user.role as AppRole,
    },
    response: null,
  };
}

export async function requireAdminOnly() {
  return requireRole(["ADMIN"]);
}
