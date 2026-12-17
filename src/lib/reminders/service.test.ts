import { beforeEach, describe, expect, it, vi } from "vitest";

const { db, listTasksMock, sendDigestMock, projectMock } = vi.hoisted(() => {
  const db = {
    user: { findMany: vi.fn() },
    reminderRun: { create: vi.fn(), findFirst: vi.fn() },
  };
  return {
    db,
    listTasksMock: vi.fn(),
    sendDigestMock: vi.fn(),
    projectMock: vi.fn(),
  };
});

vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/tasks/repository", () => ({
  listTasksForUser: (...args: unknown[]) => listTasksMock(...args),
}));
vi.mock("@/lib/email/service", () => ({
  sendDigestEmail: (...args: unknown[]) => sendDigestMock(...args),
}));
vi.mock("@/lib/reminders/projector", () => ({
  projectInAppReminders: (...args: unknown[]) => projectMock(...args),
}));

import {
  getInAppReminders,
  hasEmailDigestRunOnUtcDay,
  runDailyDigest,
} from "@/lib/reminders/service";

describe("reminder service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("delegates in-app projection to C8 projector", async () => {
    projectMock.mockResolvedValue([{ taskId: "t1", title: "A", overdue: false }]);
    const items = await getInAppReminders("u1");
    expect(projectMock).toHaveBeenCalledWith("u1");
    expect(items).toHaveLength(1);
  });

  it("detects existing email ReminderRun on the same UTC day", async () => {
    db.reminderRun.findFirst.mockResolvedValue({ id: "r1" });
    await expect(
      hasEmailDigestRunOnUtcDay("u1", new Date("2026-03-15T12:00:00.000Z")),
    ).resolves.toBe(true);
  });

  it("sends digest and creates ReminderRun after successful email", async () => {
    db.user.findMany.mockResolvedValue([{ id: "u1", email: "a@example.com" }]);
    listTasksMock.mockResolvedValue([{ id: "t1", title: "Write tests", status: "pending" }]);
    db.reminderRun.findFirst.mockResolvedValue(null);
    db.reminderRun.create.mockResolvedValue({});
    sendDigestMock.mockResolvedValue(undefined);

    const result = await runDailyDigest({ triggeredAt: "2026-03-15T09:00:00.000Z" });
    expect(sendDigestMock).toHaveBeenCalledWith("a@example.com", ["Write tests"]);
    expect(db.reminderRun.create).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ sent: 1, skipped: 0 });
  });

  it("skips digest when user has no pending tasks", async () => {
    db.user.findMany.mockResolvedValue([{ id: "u1", email: "a@example.com" }]);
    listTasksMock.mockResolvedValue([]);
    const result = await runDailyDigest({ triggeredAt: "2026-03-15T09:00:00.000Z" });
    expect(sendDigestMock).not.toHaveBeenCalled();
    expect(db.reminderRun.create).not.toHaveBeenCalled();
    expect(result).toEqual({ sent: 0, skipped: 1 });
  });

  it("skips second send on the same UTC day (idempotency)", async () => {
    db.user.findMany.mockResolvedValue([{ id: "u1", email: "a@example.com" }]);
    listTasksMock.mockResolvedValue([{ id: "t1", title: "Write tests", status: "pending" }]);
    db.reminderRun.findFirst.mockResolvedValue({ id: "existing" });
    const result = await runDailyDigest({ triggeredAt: "2026-03-15T09:00:00.000Z" });
    expect(sendDigestMock).not.toHaveBeenCalled();
    expect(result).toEqual({ sent: 0, skipped: 1 });
  });

  it("does not create ReminderRun when email send fails", async () => {
    db.user.findMany.mockResolvedValue([{ id: "u1", email: "a@example.com" }]);
    listTasksMock.mockResolvedValue([{ id: "t1", title: "Write tests", status: "pending" }]);
    db.reminderRun.findFirst.mockResolvedValue(null);
    sendDigestMock.mockRejectedValue(new Error("smtp down"));

    const result = await runDailyDigest({ triggeredAt: "2026-03-15T09:00:00.000Z" });
    expect(db.reminderRun.create).not.toHaveBeenCalled();
    expect(result).toEqual({ sent: 0, skipped: 1 });
  });

  it("continues after per-user failure", async () => {
    db.user.findMany.mockResolvedValue([
      { id: "u1", email: "fail@example.com" },
      { id: "u2", email: "ok@example.com" },
    ]);
    listTasksMock
      .mockResolvedValueOnce([{ id: "t1", title: "One", status: "pending" }])
      .mockResolvedValueOnce([{ id: "t2", title: "Two", status: "pending" }]);
    db.reminderRun.findFirst.mockResolvedValue(null);
    sendDigestMock
      .mockRejectedValueOnce(new Error("smtp down"))
      .mockResolvedValueOnce(undefined);
    db.reminderRun.create.mockResolvedValue({});

    const result = await runDailyDigest({ triggeredAt: "2026-03-15T09:00:00.000Z" });
    expect(db.reminderRun.create).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ sent: 1, skipped: 1 });
  });
});