import { beforeEach, describe, expect, it, vi } from "vitest";

const { db } = vi.hoisted(() => ({
  db: {
    managerReportee: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
    user: { findUnique: vi.fn() },
  },
}));

vi.mock("@/lib/db", () => ({ prisma: db }));

import { assignRelationship, listReporteesForManager } from "@/lib/org/service";

describe("org service", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns only the manager's reportees (may be empty)", async () => {
    db.managerReportee.findMany.mockResolvedValue([]);
    await expect(listReporteesForManager("m1")).resolves.toEqual([]);

    db.managerReportee.findMany.mockResolvedValue([
      { reportee: { id: "r1", email: "r@example.com" } },
    ]);
    await expect(listReporteesForManager("m1")).resolves.toEqual([
      { id: "r1", email: "r@example.com" },
    ]);
  });

  it("rejects self relationship assignment by email", async () => {
    const result = await assignRelationship("Mgr@Example.com", "mgr@example.com");
    expect(result).toEqual({ ok: false, error: "SELF_LINK" });
    expect(db.user.findUnique).not.toHaveBeenCalled();
  });

  it("assigns relationship after resolving emails to user ids", async () => {
    db.user.findUnique
      .mockResolvedValueOnce({ id: "m1" })
      .mockResolvedValueOnce({ id: "e1" });
    db.managerReportee.create.mockResolvedValue({
      id: "r1",
      managerId: "m1",
      reporteeId: "e1",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
      manager: { email: "mgr@example.com" },
      reportee: { email: "emp@example.com" },
    });

    const result = await assignRelationship("Mgr@Example.com", "Emp@Example.com");

    expect(db.user.findUnique).toHaveBeenCalledWith({
      where: { email: "mgr@example.com" },
      select: { id: true },
    });
    expect(db.user.findUnique).toHaveBeenCalledWith({
      where: { email: "emp@example.com" },
      select: { id: true },
    });
    expect(db.managerReportee.create).toHaveBeenCalledWith({
      data: { managerId: "m1", reporteeId: "e1" },
      select: {
        id: true,
        managerId: true,
        reporteeId: true,
        createdAt: true,
        manager: { select: { email: true } },
        reportee: { select: { email: true } },
      },
    });
    expect(result).toEqual({
      ok: true,
      relationship: {
        id: "r1",
        managerId: "m1",
        reporteeId: "e1",
        managerEmail: "mgr@example.com",
        reporteeEmail: "emp@example.com",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    });
  });
});