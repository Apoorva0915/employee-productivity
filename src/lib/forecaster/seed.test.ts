import { beforeEach, describe, expect, it, vi } from "vitest";

const { db } = vi.hoisted(() => {
  const db: Record<string, any> = {
    user: { findUnique: vi.fn(), create: vi.fn() },
    $transaction: vi.fn(),
  };
  return { db };
});

vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/logger", () => ({ log: vi.fn() }));
vi.mock("bcryptjs", () => ({ default: { hash: vi.fn(async () => "hashed") } }));

import { seedForecasterAccess } from "./seed";
import { registerSeedContributor, resetContributionsForTests } from "./registry";

describe("forecaster demo seed", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetContributionsForTests();
    db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db));
    db.user.findUnique.mockResolvedValue(null);
    db.user.create.mockResolvedValue({});
  });

  it("refuses to seed when the demo password is blank", async () => {
    await expect(seedForecasterAccess("")).rejects.toThrow(/FORECASTER_DEMO_PASSWORD/);
    expect(db.user.create).not.toHaveBeenCalled();
  });

  it("creates the four demo users", async () => {
    await seedForecasterAccess("local-demo");
    const emails = db.user.create.mock.calls.map((call: any[]) => call[0].data.email);
    expect(emails).toEqual([
      "pallav.jain@forecaster.example",
      "hari.shankar@forecaster.example",
      "sahil.thukral@forecaster.example",
      "admin@forecaster.example",
    ]);
    expect(db.user.create.mock.calls[0][0].data.passwordHash).toBe("hashed");
    expect(db.user.create.mock.calls[3][0].data.role).toBe("pilot_admin");
  });

  it("leaves an existing email unchanged", async () => {
    db.user.findUnique.mockResolvedValue({ id: "existing" });
    await seedForecasterAccess("local-demo");
    expect(db.user.create).not.toHaveBeenCalled();
  });

  it("runs registered seed contributors", async () => {
    const seed = vi.fn(async () => undefined);
    registerSeedContributor({ unit: "u2", seed });
    await seedForecasterAccess("local-demo");
    expect(seed).toHaveBeenCalledTimes(1);
  });
});
