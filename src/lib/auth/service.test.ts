import { beforeEach, describe, expect, it, vi } from "vitest";

const { db } = vi.hoisted(() => {
  const db = {
    user: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    task: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    reminderRun: { create: vi.fn() },
    $queryRaw: vi.fn(),
  };
  return { db };
});

vi.mock("@/lib/db", () => ({ prisma: db }));

import { isPasswordHashed, registerUser, verifyUser } from "@/lib/auth/service";

const baseUser = {
  id: "u1",
  email: "ada@example.com",
  passwordHash: "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy",
  role: "employee" as const,
  failedLoginCount: 0,
  windowStartedAt: null,
  lockedUntil: null,
};

describe("auth service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("stores a bcrypt hash, not plaintext", async () => {
    db.user.findUnique.mockResolvedValue(null);
    db.user.create.mockImplementation(
      async ({ data }: { data: { passwordHash: string; email: string } }) => ({
        id: "u1",
        email: data.email,
        passwordHash: data.passwordHash,
        role: "employee",
      }),
    );
    const result = await registerUser("Ada@Example.com", "password123");
    expect(result.ok).toBe(true);
    const hash = db.user.create.mock.calls[0][0].data.passwordHash as string;
    expect(isPasswordHashed(hash, "password123")).toBe(true);
  });

  it("rejects password shorter than 8 on register", async () => {
    const result = await registerUser("a@example.com", "short");
    expect(result).toEqual({ ok: false, error: "PASSWORD_TOO_SHORT" });
    expect(db.user.create).not.toHaveBeenCalled();
  });

  it("rejects duplicate email on register", async () => {
    db.user.findUnique.mockResolvedValue({ id: "u1", email: "ada@example.com" });
    const result = await registerUser("ada@example.com", "password123");
    expect(result).toEqual({ ok: false, error: "EMAIL_TAKEN" });
  });

  it("rejects bad password on sign-in", async () => {
    db.user.findUnique.mockResolvedValue(baseUser);
    db.user.update.mockResolvedValue(baseUser);
    const result = await verifyUser("ada@example.com", "wrong-password");
    expect(result).toEqual({ ok: false, error: "INVALID_CREDENTIALS" });
    expect(db.user.update).toHaveBeenCalled();
  });

  it("returns LOCKED when lockedUntil is in the future", async () => {
    db.user.findUnique.mockResolvedValue({
      ...baseUser,
      lockedUntil: new Date("2099-01-01T00:00:00.000Z"),
    });
    const result = await verifyUser("ada@example.com", "password123");
    expect(result).toEqual({ ok: false, error: "LOCKED" });
  });

  it("resets lockout counters on successful login", async () => {
    db.user.findUnique.mockResolvedValue({
      ...baseUser,
      failedLoginCount: 2,
      windowStartedAt: new Date(),
    });
    db.user.update.mockResolvedValue(baseUser);
    const bcrypt = await import("bcryptjs");
    const hash = await bcrypt.hash("password123", 10);
    db.user.findUnique.mockResolvedValue({ ...baseUser, passwordHash: hash });
    const result = await verifyUser("ada@example.com", "password123");
    expect(result.ok).toBe(true);
    expect(db.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ failedLoginCount: 0, lockedUntil: null }),
      }),
    );
  });

  it("locks account after five failures in the same window", async () => {
    const now = new Date("2026-06-01T10:00:00.000Z");
    const windowStart = new Date("2026-06-01T09:50:00.000Z");
    db.user.findUnique.mockResolvedValue({
      ...baseUser,
      failedLoginCount: 4,
      windowStartedAt: windowStart,
    });
    db.user.update.mockImplementation(async ({ data }) => ({
      ...baseUser,
      ...data,
    }));
    const result = await verifyUser("ada@example.com", "wrong", now);
    expect(result).toEqual({ ok: false, error: "LOCKED" });
  });
});