export const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
export const LOCKOUT_DURATION_MS = 15 * 60 * 1000;
export const MAX_FAILED_LOGINS = 5;

export type LockoutFields = {
  failedLoginCount: number;
  windowStartedAt: Date | null;
  lockedUntil: Date | null;
};

export function isAccountLocked(lockedUntil: Date | null | undefined, now = new Date()): boolean {
  return !!lockedUntil && lockedUntil.getTime() > now.getTime();
}

/** Apply one failed login attempt (BR2.6). */
export function nextFailureState(
  current: LockoutFields,
  now = new Date(),
): LockoutFields {
  const windowStart = current.windowStartedAt;
  const windowExpired =
    windowStart == null || now.getTime() - windowStart.getTime() >= LOCKOUT_WINDOW_MS;

  let failedLoginCount: number;
  let windowStartedAt: Date | null;

  if (windowExpired) {
    failedLoginCount = 1;
    windowStartedAt = now;
  } else {
    failedLoginCount = current.failedLoginCount + 1;
    windowStartedAt = windowStart;
  }

  let lockedUntil = current.lockedUntil;
  if (failedLoginCount >= MAX_FAILED_LOGINS) {
    lockedUntil = new Date(now.getTime() + LOCKOUT_DURATION_MS);
  }

  return { failedLoginCount, windowStartedAt, lockedUntil };
}

export function clearedLockoutState(): LockoutFields {
  return { failedLoginCount: 0, windowStartedAt: null, lockedUntil: null };
}