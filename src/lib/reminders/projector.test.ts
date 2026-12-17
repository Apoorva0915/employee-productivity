import { beforeEach, describe, expect, it, vi } from "vitest";

const { listTasksMock, listOverdueMock } = vi.hoisted(() => ({
  listTasksMock: vi.fn(),
  listOverdueMock: vi.fn(),
}));

vi.mock("@/lib/tasks/repository", () => ({
  listTasksForUser: (...args: unknown[]) => listTasksMock(...args),
  listPendingOverdue: (...args: unknown[]) => listOverdueMock(...args),
}));

import { projectInAppReminders } from "@/lib/reminders/projector";

describe("reminder projector (C8)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns empty items when user has no pending tasks", async () => {
    listTasksMock.mockResolvedValue([
      { id: "t1", title: "Done", status: "completed" },
    ]);
    listOverdueMock.mockResolvedValue([]);
    await expect(projectInAppReminders("u1")).resolves.toEqual([]);
  });

  it("maps taskId, title, and overdue from C8 queries", async () => {
    listTasksMock.mockResolvedValue([
      { id: "t1", title: "A", status: "pending" },
      { id: "t2", title: "B", status: "pending" },
      { id: "t3", title: "C", status: "completed" },
    ]);
    listOverdueMock.mockResolvedValue([{ id: "t1", title: "A" }]);
    await expect(projectInAppReminders("u1")).resolves.toEqual([
      { taskId: "t1", title: "A", overdue: true },
      { taskId: "t2", title: "B", overdue: false },
    ]);
  });
});