import { getIronSession, SessionOptions } from "iron-session";
import { cookies } from "next/headers";
export type UserRole = "employee" | "manager" | "pilot_admin";

export type SessionUser = {
  userId: string;
  email: string;
  role: UserRole;
};

export type AppSession = {
  user?: SessionUser;
  next?: string;
};

export class SessionConfigError extends Error {
  readonly code = "SESSION_SECRET_MISSING" as const;

  constructor() {
    super("SESSION_SECRET is required and must not be blank");
    this.name = "SessionConfigError";
  }
}

export function resolveSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret) {
    throw new SessionConfigError();
  }
  return secret;
}

function buildSessionOptions(secret: string): SessionOptions {
  return {
    password: secret,
    cookieName: "epa_session",
    cookieOptions: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
    },
  };
}

export function sessionOptionsForTests(secret?: string): SessionOptions {
  const resolved = secret ?? process.env.SESSION_SECRET?.trim();
  if (!resolved) {
    throw new SessionConfigError();
  }
  return buildSessionOptions(resolved);
}

export async function getSession() {
  const secret = resolveSessionSecret();
  return getIronSession<AppSession>(await cookies(), buildSessionOptions(secret));
}