import { createHash, randomBytes } from "crypto";

export type OidcConfig = {
  issuer: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
};

export function readOidcConfig(): OidcConfig | null {
  const issuer = process.env.OIDC_ISSUER?.trim();
  const clientId = process.env.OIDC_CLIENT_ID?.trim();
  const clientSecret = process.env.OIDC_CLIENT_SECRET?.trim();
  const redirectUri = process.env.OIDC_REDIRECT_URI?.trim();
  if (!issuer || !clientId || !clientSecret || !redirectUri) {
    return null;
  }
  return { issuer: issuer.replace(/\/$/, ""), clientId, clientSecret, redirectUri };
}

export function createSsoState(): string {
  return randomBytes(24).toString("hex");
}

export function buildAuthorizationUrl(authorizationEndpoint: string, config: OidcConfig, state: string): string {
  const url = new URL(authorizationEndpoint);
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("redirect_uri", config.redirectUri);
  url.searchParams.set("state", state);
  return url.toString();
}

export async function fetchAuthorizationEndpoint(issuer: string): Promise<string> {
  const res = await fetch(`${issuer}/.well-known/openid-configuration`);
  if (!res.ok) {
    throw new Error("OIDC discovery failed");
  }
  const doc = (await res.json()) as { authorization_endpoint: string };
  return doc.authorization_endpoint;
}

export type OidcIdentity = { subject: string; email: string };

export type OidcExchangeDeps = {
  discoverDocument: (issuer: string) => Promise<{ token_endpoint: string; userinfo_endpoint?: string }>;
  exchangeCode: (
    tokenEndpoint: string,
    params: URLSearchParams,
  ) => Promise<{ access_token: string; id_token?: string }>;
  fetchUserInfo: (userinfoEndpoint: string, accessToken: string) => Promise<{ sub: string; email?: string }>;
  decodeIdTokenEmail?: (idToken: string) => string | null;
};

const defaultDeps: OidcExchangeDeps = {
  async discoverDocument(issuer) {
    const res = await fetch(`${issuer}/.well-known/openid-configuration`);
    if (!res.ok) {
      throw new Error("OIDC discovery failed");
    }
    return res.json() as Promise<{ token_endpoint: string; userinfo_endpoint?: string }>;
  },
  async exchangeCode(tokenEndpoint, params) {
    const res = await fetch(tokenEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });
    if (!res.ok) {
      throw new Error("OIDC token exchange failed");
    }
    return res.json() as Promise<{ access_token: string; id_token?: string }>;
  },
  async fetchUserInfo(userinfoEndpoint, accessToken) {
    const res = await fetch(userinfoEndpoint, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      throw new Error("OIDC userinfo failed");
    }
    return res.json() as Promise<{ sub: string; email?: string }>;
  },
  decodeIdTokenEmail(idToken) {
    const parts = idToken.split(".");
    if (parts.length < 2) return null;
    try {
      const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as {
        email?: string;
      };
      return payload.email?.toLowerCase() ?? null;
    } catch {
      return null;
    }
  },
};

export async function exchangeCodeForIdentity(
  config: OidcConfig,
  code: string,
  deps: OidcExchangeDeps = defaultDeps,
): Promise<OidcIdentity> {
  const doc = await deps.discoverDocument(config.issuer);
  const params = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: config.clientId,
    client_secret: config.clientSecret,
    redirect_uri: config.redirectUri,
  });
  const tokens = await deps.exchangeCode(doc.token_endpoint, params);

  let email: string | null = null;
  let subject = "";

  if (doc.userinfo_endpoint) {
    const info = await deps.fetchUserInfo(doc.userinfo_endpoint, tokens.access_token);
    subject = info.sub;
    email = info.email?.trim().toLowerCase() ?? null;
  }

  if (!email && tokens.id_token && deps.decodeIdTokenEmail) {
    email = deps.decodeIdTokenEmail(tokens.id_token);
  }

  if (!email) {
    throw new Error("OIDC email missing");
  }
  if (!subject && tokens.id_token) {
    const parts = tokens.id_token.split(".");
    if (parts.length >= 2) {
      const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as { sub?: string };
      subject = payload.sub ?? createHash("sha256").update(email).digest("hex");
    }
  }
  if (!subject) {
    subject = createHash("sha256").update(email).digest("hex");
  }

  return { subject, email };
}