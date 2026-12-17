import { describe, expect, it } from "vitest";
import { mapTaskWithOverdue, mapTasksWithOverdue } from "@/lib/tasks/mapper";
import type { Task } from "@prisma/client";

const baseTask: Task = {
  id: "t1",
  userId: "u1",
  title: "Demo",
  status: "pending",
  dueDate: new Date("2026-03-14T00:00:00.000Z"),
  completedAt: null,
  createdAt: new Date("2026-03-01T00:00:00.000Z"),
  updatedAt: new Date("2026-03-01T00:00:00.000Z"),
};

describe("task overdue projector", () => {
  const now = new Date("2026-03-15T12:00:00.000Z");

  it("marks pending tasks due before today UTC as overdue", () => {
    expect(mapTaskWithOverdue(baseTask, now).overdue).toBe(true);
  });

  it("does not mark pending due today or completed tasks as overdue", () => {
    expect(
      mapTaskWithOverdue(
        { ...baseTask, dueDate: new Date("2026-03-15T00:00:00.000Z") },
        now,
      ).overdue,
    ).toBe(false);
    expect(
      mapTaskWithOverdue({ ...baseTask, status: "completed" }, now).overdue,
    ).toBe(false);
    expect(mapTaskWithOverdue({ ...baseTask, dueDate: null }, now).overdue).toBe(false);
  });

  it("maps a list preserving overdue flags", () => {
    const mapped = mapTasksWithOverdue([baseTask], now);
    expect(mapped).toHaveLength(1);
    expect(mapped[0].overdue).toBe(true);
  });
});