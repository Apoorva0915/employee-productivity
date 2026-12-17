import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  buildAuthorizationUrl,
  createSsoState,
  fetchAuthorizationEndpoint,
  readOidcConfig,
} from "@/lib/auth/oidc";
import { problemResponse } from "@/lib/api/problem";

const SSO_STATE_COOKIE = "epa_sso_state";

export async function GET() {
  const config = readOidcConfig();
  if (!config) {
    return problemResponse(503, "Service Unavailable", "SSO is not configured");
  }
  const state = createSsoState();
  const jar = await cookies();
  jar.set(SSO_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  let authorizationEndpoint: string;
  try {
    authorizationEndpoint = await fetchAuthorizationEndpoint(config.issuer);
  } catch {
    return problemResponse(503, "Service Unavailable", "SSO discovery failed");
  }
  const url = buildAuthorizationUrl(authorizationEndpoint, config, state);
  return NextResponse.redirect(url);
}