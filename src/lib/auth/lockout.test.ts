import { describe, expect, it } from "vitest";
import {
  LOCKOUT_WINDOW_MS,
  MAX_FAILED_LOGINS,
  nextFailureState,
  clearedLockoutState,
} from "@/lib/auth/lockout";

describe("lockout window (BR2.6)", () => {
  const t0 = new Date("2026-01-01T12:00:00.000Z");

  it("restarts window when outside 15 minutes", () => {
    const prev = {
      failedLoginCount: 4,
      windowStartedAt: new Date(t0.getTime() - LOCKOUT_WINDOW_MS - 1),
      lockedUntil: null,
    };
    const next = nextFailureState(prev, t0);
    expect(next.failedLoginCount).toBe(1);
    expect(next.windowStartedAt?.getTime()).toBe(t0.getTime());
  });

  it("increments inside window and locks at 5", () => {
    let state = clearedLockoutState();
    for (let i = 0; i < MAX_FAILED_LOGINS - 1; i++) {
      state = nextFailureState(state, new Date(t0.getTime() + i * 1000));
      state.windowStartedAt = t0;
    }
    const locked = nextFailureState(
      { ...state, windowStartedAt: t0, failedLoginCount: MAX_FAILED_LOGINS - 1 },
      t0,
    );
    expect(locked.failedLoginCount).toBe(MAX_FAILED_LOGINS);
    expect(locked.lockedUntil).not.toBeNull();
  });
});