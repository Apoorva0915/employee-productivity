import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { exchangeCodeForIdentity, readOidcConfig } from "@/lib/auth/oidc";
import { resolveUserForSso } from "@/lib/auth/sso";
import { getSession, SessionConfigError } from "@/lib/session";
import { problemResponse } from "@/lib/api/problem";
import { log } from "@/lib/logger";
import { resolveLanding } from "@/lib/forecaster/http";
import { safeInternalPath } from "@/lib/forecaster/landing";

const SSO_STATE_COOKIE = "epa_sso_state";

async function failedSsoReturn(req: NextRequest, status: "cancelled" | "failed") {
  const target = new URL(`/login?sso=${status}`, req.url);
  try {
    const session = await getSession();
    const kept = safeInternalPath(session.next);
    if (kept) target.searchParams.set("next", kept);
  } catch {
    // The existing sign-in page still opens.
  }
  return NextResponse.redirect(target);
}

export async function GET(req: NextRequest) {
  const config = readOidcConfig();
  if (!config) {
    return problemResponse(503, "Service Unavailable", "SSO is not configured");
  }

  const error = req.nextUrl.searchParams.get("error");
  if (error) {
    return failedSsoReturn(req, "cancelled");
  }

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const jar = await cookies();
  const expectedState = jar.get(SSO_STATE_COOKIE)?.value;
  jar.delete(SSO_STATE_COOKIE);

  if (!code || !state || !expectedState || state !== expectedState) {
    return failedSsoReturn(req, "failed");
  }

  let identity;
  try {
    identity = await exchangeCodeForIdentity(config, code);
  } catch {
    return failedSsoReturn(req, "failed");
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
  const requested = session.next;
  session.user = { userId: user.id, email: user.email, role: user.role };
  delete session.next;
  await session.save();
  log("info", "user_signed_in_sso", { userId: user.id });
  const landingPath = await resolveLanding(user.id, requested);
  return NextResponse.redirect(new URL(landingPath, req.url));
}