import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { exchangeCodeForIdentity, readOidcConfig } from "@/lib/auth/oidc";
import { resolveUserForSso } from "@/lib/auth/sso";
import { getSession, SessionConfigError } from "@/lib/session";
import { problemResponse } from "@/lib/api/problem";
import { log } from "@/lib/logger";

const SSO_STATE_COOKIE = "epa_sso_state";

export async function GET(req: NextRequest) {
  const config = readOidcConfig();
  if (!config) {
    return problemResponse(503, "Service Unavailable", "SSO is not configured");
  }

  const error = req.nextUrl.searchParams.get("error");
  if (error) {
    return NextResponse.redirect(new URL("/login?sso=cancelled", req.url));
  }

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const jar = await cookies();
  const expectedState = jar.get(SSO_STATE_COOKIE)?.value;
  jar.delete(SSO_STATE_COOKIE);

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(new URL("/login?sso=failed", req.url));
  }

  let identity;
  try {
    identity = await exchangeCodeForIdentity(config, code);
  } catch {
    return NextResponse.redirect(new URL("/login?sso=failed", req.url));
  }

  let session;
  try {
    session = await getSession();
  } catch (err) {
    if (err instanceof SessionConfigError) {
      return problemResponse(503, "Service Unavailable", err.message);
    }
    throw err;
  }

  const user = await resolveUserForSso(identity.subject, identity.email);
  session.user = { userId: user.id, email: user.email, role: user.role };
  await session.save();
  log("info", "user_signed_in_sso", { userId: user.id });
  return NextResponse.redirect(new URL("/tasks", req.url));
}