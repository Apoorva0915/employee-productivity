import { afterEach, describe, expect, it, vi } from "vitest";

const cookieStore = {
  get: vi.fn(),
  set: vi.fn(),
};

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => cookieStore),
}));

const ironSession = {
  user: undefined as unknown,
  save: vi.fn(),
  destroy: vi.fn(),
};

vi.mock("iron-session", () => ({
  getIronSession: vi.fn(async () => ironSession),
}));

describe("session fail-closed", () => {
  const original = process.env.SESSION_SECRET;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.SESSION_SECRET;
    } else {
      process.env.SESSION_SECRET = original;
    }
    vi.clearAllMocks();
  });

  it("refuses getSession when SESSION_SECRET is missing", async () => {
    delete process.env.SESSION_SECRET;
    const { getSession, SessionConfigError } = await import("@/lib/session");
    await expect(getSession()).rejects.toBeInstanceOf(SessionConfigError);
  });

  it("allows getSession when SESSION_SECRET is set", async () => {
    process.env.SESSION_SECRET = "x".repeat(32);
    vi.resetModules();
    const { getSession } = await import("@/lib/session");
    await expect(getSession()).resolves.toBe(ironSession);
  });
});