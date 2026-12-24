import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireSessionMock, access, db } = vi.hoisted(() => ({
  requireSessionMock: vi.fn(),
  access: {
    getAccessContext: vi.fn(),
    authorizePage: vi.fn(),
    listAdminUsers: vi.fn(),
  },
  db: {
    auditEntry: { findMany: vi.fn() },
  },
}));

vi.mock("@/lib/api/auth", () => ({
  requireSession: (...args: unknown[]) => requireSessionMock(...args),
}));
vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/logger", () => ({ log: vi.fn() }));
vi.mock("@/lib/forecaster/access", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/forecaster/access")>();
  return {
    ...actual,
    getAccessContext: (...args: unknown[]) => access.getAccessContext(...args),
    authorizePage: (...args: unknown[]) => access.authorizePage(...args),
    listAdminUsers: (...args: unknown[]) => access.listAdminUsers(...args),
  };
});
vi.mock("@/lib/forecaster/register-contributions", () => ({
  registerContributions: () => undefined,
}));

import { GET as accessGet } from "./access/route";
import { GET as usersGet } from "./users/route";
import { GET as auditGet } from "./audit/route";

const context = {
  user: { id: "admin", email: "admin@example.com", displayName: "Admin", role: "pilot_admin" },
  persona: "SYSTEM_ADMIN" as const,
  homePath: "/users",
  links: [],
  forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
};

function p95(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[18]!;
}

async function measure(route: () => Promise<Response>, times = 20): Promise<number[]> {
  const elapsed: number[] = [];
  for (let index = 0; index < times; index += 1) {
    const started = Date.now();
    const res = await route();
    if (res.status !== 200) throw new Error(`Expected 200, received ${res.status}`);
    elapsed.push(Date.now() - started);
  }
  return elapsed;
}

describe("access route latency", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireSessionMock.mockResolvedValue({
      user: { userId: "admin", email: "admin@example.com", role: "pilot_admin" },
    });
    access.getAccessContext.mockResolvedValue({ ok: true, context });
    access.authorizePage.mockResolvedValue({ ok: true, context });
    access.listAdminUsers.mockResolvedValue([
      {
        id: "admin",
        email: "admin@example.com",
        displayName: "Admin",
        role: "pilot_admin",
        persona: "SYSTEM_ADMIN",
        ownedProjectIds: [],
      },
    ]);
    db.auditEntry.findMany.mockResolvedValue([]);
  });

  it("keeps the access decision p95 under 500 ms", async () => {
    expect(p95(await measure(() => accessGet()))).toBeLessThan(500);
  });

  it("keeps users and audit p95 under 1000 ms", async () => {
    expect(p95(await measure(() => usersGet()))).toBeLessThan(1000);
    expect(
      p95(await measure(() => auditGet(new NextRequest("http://localhost/api/forecaster/audit")))),
    ).toBeLessThan(1000);
  });
});
