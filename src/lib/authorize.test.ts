import { beforeEach, describe, expect, it, vi } from "vitest";

const { db } = vi.hoisted(() => ({
  db: {
    user: { findUnique: vi.fn() },
    managerReportee: { findFirst: vi.fn() },
  },
}));

vi.mock("@/lib/db", () => ({ prisma: db }));

import { authorize } from "@/lib/authorize";

describe("authorize (C7)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("denies unauthenticated actors", async () => {
    await expect(
      authorize({ actorUserId: "", targetUserId: "u2", action: "read" }),
    ).resolves.toEqual({ allowed: false, reason: "unauthenticated" });
  });

  it("allows self read and mutate", async () => {
    await expect(
      authorize({ actorUserId: "u1", targetUserId: "u1", action: "read" }),
    ).resolves.toEqual({ allowed: true });
    await expect(
      authorize({ actorUserId: "u1", targetUserId: "u1", action: "mutate" }),
    ).resolves.toEqual({ allowed: true });
  });

  it("allows manager read of reportee", async () => {
    db.managerReportee.findFirst.mockResolvedValue({ id: "rel1" });
    await expect(
      authorize({ actorUserId: "mgr", targetUserId: "rep", action: "read" }),
    ).resolves.toEqual({ allowed: true });
  });

  it("denies manager mutate of reportee", async () => {
    db.managerReportee.findFirst.mockResolvedValue({ id: "rel1" });
    await expect(
      authorize({ actorUserId: "mgr", targetUserId: "rep", action: "mutate" }),
    ).resolves.toEqual({ allowed: false, reason: "forbidden" });
  });

  it("denies peer read without relationship", async () => {
    db.managerReportee.findFirst.mockResolvedValue(null);
    await expect(
      authorize({ actorUserId: "u1", targetUserId: "u2", action: "read" }),
    ).resolves.toEqual({ allowed: false, reason: "forbidden" });
  });

  it("allows admin only for pilot_admin role", async () => {
    db.user.findUnique.mockResolvedValue({ role: "employee" });
    await expect(
      authorize({ actorUserId: "u1", targetUserId: "u1", action: "admin" }),
    ).resolves.toEqual({ allowed: false, reason: "forbidden" });

    db.user.findUnique.mockResolvedValue({ role: "pilot_admin" });
    await expect(
      authorize({ actorUserId: "u1", targetUserId: "u1", action: "admin" }),
    ).resolves.toEqual({ allowed: true });
  });
});