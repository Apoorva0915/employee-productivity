import { NextRequest, NextResponse } from "next/server";

const PUBLIC_API_PREFIXES = [
  "/api/health",
  "/api/auth/register",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/session",
  "/api/auth/sso/start",
  "/api/auth/sso/callback",
  // C6 digest job uses X-Job-Token (not session); gate enforces privilege in-handler.
  "/api/jobs/digest",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  if (PUBLIC_API_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }

  const hasSessionCookie = request.cookies.has("epa_session");
  if (!hasSessionCookie) {
    return NextResponse.json(
      {
        type: "about:blank",
        title: "Unauthorized",
        status: 401,
        detail: "Authentication required",
      },
      {
        status: 401,
        headers: { "Content-Type": "application/problem+json" },
      },
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};