import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import type { UserRole } from "@/lib/session";
import {
  clearedLockoutState,
  isAccountLocked,
  nextFailureState,
} from "@/lib/auth/lockout";

const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 8;

export type AuthUser = { id: string; email: string; role: UserRole };

export async function registerUser(email: string, password: string) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false as const, error: "PASSWORD_TOO_SHORT" as const };
  }
  const normalized = email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalized } });
  if (existing) {
    return { ok: false as const, error: "EMAIL_TAKEN" as const };
  }
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: { email: normalized, passwordHash },
  });
  return {
    ok: true as const,
    user: { id: user.id, email: user.email, role: user.role },
  };
}

export async function verifyUser(email: string, password: string, now = new Date()) {
  const normalized = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user) {
    return { ok: false as const, error: "INVALID_CREDENTIALS" as const };
  }

  if (isAccountLocked(user.lockedUntil, now)) {
    return { ok: false as const, error: "LOCKED" as const };
  }

  if (!user.passwordHash) {
    await recordFailedLogin(user.id, user, now);
    return { ok: false as const, error: "INVALID_CREDENTIALS" as const };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const failureResult = await recordFailedLogin(user.id, user, now);
    if (failureResult.locked) {
      return { ok: false as const, error: "LOCKED" as const };
    }
    return { ok: false as const, error: "INVALID_CREDENTIALS" as const };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: clearedLockoutState(),
  });

  return {
    ok: true as const,
    user: { id: user.id, email: user.email, role: user.role },
  };
}

async function recordFailedLogin(
  userId: string,
  user: {
    failedLoginCount: number;
    windowStartedAt: Date | null;
    lockedUntil: Date | null;
  },
  now: Date,
): Promise<{ locked: boolean }> {
  const next = nextFailureState(
    {
      failedLoginCount: user.failedLoginCount,
      windowStartedAt: user.windowStartedAt,
      lockedUntil: user.lockedUntil,
    },
    now,
  );
  await prisma.user.update({
    where: { id: userId },
    data: next,
  });
  return { locked: isAccountLocked(next.lockedUntil, now) };
}

export function isPasswordHashed(stored: string, plaintext: string) {
  return stored !== plaintext && stored.startsWith("$2");
}