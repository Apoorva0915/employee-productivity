import { beforeEach, describe, expect, it, vi } from "vitest";

const { listTasksMock, listOverdueMock } = vi.hoisted(() => ({
  listTasksMock: vi.fn(),
  listOverdueMock: vi.fn(),
}));

vi.mock("@/lib/tasks/repository", () => ({
  listTasksForUser: (...args: unknown[]) => listTasksMock(...args),
  listPendingOverdue: (...args: unknown[]) => listOverdueMock(...args),
}));

vi.mock("@/lib/bedrock/langgraph", () => ({
  generateNarrativeViaLangGraph: vi.fn(),
}));

import {
  buildDailySummary,
  buildWeeklySummary,
  setNarrativePort,
} from "@/lib/summaries/service";

describe("summary service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setNarrativePort(null);
  });

  it("aggregates via C8 and attaches narrative", async () => {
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
        id: "p1",
        title: "Late",
        status: "pending",
        completedAt: null,
        dueDate: new Date("2026-03-10"),
      },
      {
        id: "p2",
        title: "Soon",
        status: "pending",
        completedAt: null,
        dueDate: new Date("2026-03-20"),
      },
    ]);
    listOverdueMock.mockResolvedValue([
      { id: "p1", title: "Late", status: "pending", dueDate: new Date("2026-03-10") },
    ]);
    setNarrativePort(async () => "Nice progress today.");

    const summary = await buildDailySummary("u1", ref);
    expect(summary.completedCount).toBe(1);
    expect(summary.pendingCount).toBe(2);
    expect(summary.overdueCount).toBe(1);
    expect(summary.narrative).toBe("Nice progress today.");
    expect(summary.bedrockError).toBe(false);
  });

  it("Bedrock failure keeps counts and sets bedrockError", async () => {
    listTasksMock.mockResolvedValue([
      { id: "p1", title: "Open", status: "pending", completedAt: null, dueDate: null },
    ]);
    listOverdueMock.mockResolvedValue([]);
    setNarrativePort(async () => {
      throw new Error("Bedrock down");
    });

    const summary = await buildDailySummary("u1", new Date("2026-03-15T12:00:00.000Z"));
    expect(summary.pendingCount).toBe(1);
    expect(summary.completedCount).toBe(0);
    expect(summary.narrative).toBeNull();
    expect(summary.bedrockError).toBe(true);
  });

  it("weekly summary uses weekly aggregate", async () => {
    const ref = new Date("2026-03-18T10:00:00.000Z");
    listTasksMock.mockResolvedValue([]);
    listOverdueMock.mockResolvedValue([]);
    setNarrativePort(async () => "Quiet week.");
    const summary = await buildWeeklySummary("u1", ref);
    expect(summary.period).toBe("weekly");
    expect(summary.start).toBe("2026-03-16T00:00:00.000Z");
    expect(summary.narrative).toBe("Quiet week.");
  });
});
