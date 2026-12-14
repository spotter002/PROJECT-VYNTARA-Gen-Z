import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIES = [
  "authjs.session-token",
  "__Secure-authjs.session-token",
  "next-auth.session-token",
  "__Secure-next-auth.session-token",
];

type Bucket = { count: number; resetAt: number };
const loginBuckets = new Map<string, Bucket>();

/**
 * Edge-level gate:
 *  - throttles credential login attempts per IP
 *  - blocks unauthenticated traffic to admin pages/APIs
 * Full role verification still happens server-side via requireRole() on every
 * admin route and API.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";

  if (pathname === "/api/auth/callback/credentials" && request.method === "POST") {
    const now = Date.now();
    const bucket = loginBuckets.get(ip);
    if (!bucket || bucket.resetAt <= now) {
      loginBuckets.set(ip, { count: 1, resetAt: now + 5 * 60_000 });
      if (loginBuckets.size > 10_000) {
        for (const [key, value] of loginBuckets) {
          if (value.resetAt <= now) loginBuckets.delete(key);
        }
      }
    } else {
      bucket.count += 1;
      if (bucket.count > 10) {
        return NextResponse.json(
          { error: "Too many login attempts. Try again in a few minutes." },
          { status: 429 }
        );
      }
    }
    return NextResponse.next();
  }

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const isApi = pathname.startsWith("/api/admin");
  const hasSessionCookie = SESSION_COOKIES.some((name) => request.cookies.has(name));

  if (!hasSessionCookie) {
    if (isApi) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    if (pathname !== "/admin") url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/api/auth/callback/credentials",
  ],
};
