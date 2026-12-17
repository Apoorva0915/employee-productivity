import { beforeEach, describe, expect, it, vi } from "vitest";

const { db } = vi.hoisted(() => {
  const db = {
    user: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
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

import {
  createTask,
  deleteTask,
  findOverduePendingForUser,
  listPendingOverdue,
  listTasksByUser,
  listTasksForUser,
  listUsersExcept,
  updateTask,
} from "@/lib/tasks/repository";

describe("task repository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a task for a user", async () => {
    const created = {
      id: "t1",
      userId: "u1",
      title: "Ship POC",
      dueDate: null,
      status: "pending",
      completedAt: null,
    };
    db.task.create.mockResolvedValue(created);
    const result = await createTask({ userId: "u1", title: "  Ship POC  " });
    expect(db.task.create).toHaveBeenCalledWith({
      data: { userId: "u1", title: "Ship POC", dueDate: null },
    });
    expect(result).toEqual(created);
  });

  it("lists tasks scoped by userId", async () => {
    db.task.findMany.mockResolvedValue([{ id: "t1", userId: "u1" }]);
    const rows = await listTasksByUser("u1");
    expect(db.task.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "u1" } }),
    );
    expect(rows).toHaveLength(1);
  });

  it("C8 listTasksForUser delegates to user-scoped list", async () => {
    db.task.findMany.mockResolvedValue([]);
    await listTasksForUser("u9");
    expect(db.task.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "u9" } }),
    );
  });

  it("C8 listPendingOverdue matches overdue pending query", async () => {
    const now = new Date("2026-03-15T12:00:00.000Z");
    db.task.findMany.mockResolvedValue([]);
    await listPendingOverdue("u1", now);
    await findOverduePendingForUser("u1", now);
    expect(db.task.findMany).toHaveBeenCalledTimes(2);
  });

  it("sets completedAt when completing and clears when reopening", async () => {
    db.task.findFirst.mockResolvedValue({ id: "t1", userId: "u1", status: "pending" });
    db.task.update.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      id: "t1",
      ...data,
    }));

    await updateTask("t1", "u1", { status: "completed" });
    expect(db.task.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: "completed",
          completedAt: expect.any(Date),
        }),
      }),
    );

    await updateTask("t1", "u1", { status: "pending" });
    expect(db.task.update).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: "pending",
          completedAt: null,
        }),
      }),
    );
  });

  it("deletes an owned task", async () => {
    db.task.findFirst.mockResolvedValue({ id: "t1", userId: "u1" });
    db.task.delete.mockResolvedValue({});
    expect(await deleteTask("t1", "u1")).toBe(true);
    expect(db.task.delete).toHaveBeenCalledWith({ where: { id: "t1" } });
  });

  it("overdue query returns only pending past-due rows", async () => {
    const now = new Date("2026-03-15T12:00:00.000Z");
    db.task.findMany.mockResolvedValue([{ id: "overdue-1" }]);
    await findOverduePendingForUser("u1", now);
    expect(db.task.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: "u1",
          status: "pending",
          dueDate: { lt: new Date("2026-03-15T00:00:00.000Z") },
        },
      }),
    );
  });

  it("lists other users for the multi-user picker", async () => {
    db.user.findMany.mockResolvedValue([{ id: "u2", email: "b@example.com" }]);
    const users = await listUsersExcept("u1");
    expect(db.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { NOT: { id: "u1" } } }),
    );
    expect(users[0].email).toBe("b@example.com");
  });
});
