import { beforeEach, describe, expect, it, vi } from "vitest";

const { listTasksMock, listOverdueMock } = vi.hoisted(() => ({
  listTasksMock: vi.fn(),
  listOverdueMock: vi.fn(),
}));

vi.mock("@/lib/tasks/repository", () => ({
  listTasksForUser: (...args: unknown[]) => listTasksMock(...args),
  listPendingOverdue: (...args: unknown[]) => listOverdueMock(...args),
}));

import { aggregateSummaryForUser } from "@/lib/summaries/aggregator";

describe("summary aggregator (C8)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("counts completed in daily window; pending is full backlog", async () => {
    const ref = new Date("2026-03-15T12:00:00.000Z");
    listTasksMock.mockResolvedValue([
      {
        id: "c1",
        title: "Done",
        status: "completed",
        completedAt: new Date("2026-03-15T09:00:00.000Z"),
        dueDate: null,
      },
      {
        id: "c-old",
        title: "Yesterday",
        status: "completed",
        completedAt: new Date("2026-03-14T09:00:00.000Z"),
        dueDate: null,
      },
      {
        id: "p1",
        title: "Open",
        status: "pending",
        completedAt: null,
        dueDate: new Date("2026-03-20"),
      },
    ]);
    listOverdueMock.mockResolvedValue([]);

    const summary = await aggregateSummaryForUser("u1", "daily", ref);
    expect(summary.completedCount).toBe(1);
    expect(summary.pendingCount).toBe(1);
    expect(summary.overdueCount).toBe(0);
    expect(listTasksMock).toHaveBeenCalledWith("u1");
  });

  it("overdueCount comes from C8 listPendingOverdue", async () => {
    const ref = new Date("2026-03-15T12:00:00.000Z");
    listTasksMock.mockResolvedValue([
      {
        id: "p1",
        title: "Late",
        status: "pending",
        completedAt: null,
        dueDate: new Date("2026-03-10"),
      },
    ]);
    listOverdueMock.mockResolvedValue([
      { id: "p1", title: "Late", status: "pending", dueDate: new Date("2026-03-10") },
    ]);

    const summary = await aggregateSummaryForUser("u1", "daily", ref);
    expect(summary.overdueCount).toBe(1);
    expect(listOverdueMock).toHaveBeenCalledWith("u1", ref);
  });

  it("zeros when no tasks", async () => {
    listTasksMock.mockResolvedValue([]);
    listOverdueMock.mockResolvedValue([]);
    const summary = await aggregateSummaryForUser(
      "u1",
      "daily",
      new Date("2026-03-15T12:00:00.000Z"),
    );
    expect(summary.completedCount).toBe(0);
    expect(summary.pendingCount).toBe(0);
    expect(summary.overdueCount).toBe(0);
  });

  it("weekly window is Monday–Sunday UTC", async () => {
    const ref = new Date("2026-03-18T10:00:00.000Z");
    listTasksMock.mockResolvedValue([]);
    listOverdueMock.mockResolvedValue([]);
    const summary = await aggregateSummaryForUser("u1", "weekly", ref);
    expect(summary.start).toBe("2026-03-16T00:00:00.000Z");
    expect(summary.end).toBe("2026-03-22T23:59:59.999Z");
  });
});
