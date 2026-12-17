import { Prisma, TaskStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { startOfTodayUtc } from "@/lib/dates";

export type TaskCreateInput = {
  userId: string;
  title: string;
  dueDate?: Date | null;
};

export async function createTask(input: TaskCreateInput) {
  return prisma.task.create({
    data: {
      userId: input.userId,
      title: input.title.trim(),
      dueDate: input.dueDate ?? null,
    },
  });
}

export async function listTasksByUser(userId: string) {
  return prisma.task.findMany({
    where: { userId },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
  });
}

export async function getTaskById(taskId: string) {
  return prisma.task.findUnique({ where: { id: taskId } });
}

export async function getTaskForUser(taskId: string, userId: string) {
  return prisma.task.findFirst({ where: { id: taskId, userId } });
}

export async function updateTask(
  taskId: string,
  userId: string,
  data: { title?: string; dueDate?: Date | null; status?: TaskStatus },
) {
  const existing = await getTaskForUser(taskId, userId);
  if (!existing) return null;

  const completedAt =
    data.status === "completed"
      ? new Date()
      : data.status === "pending"
        ? null
        : undefined;

  return prisma.task.update({
    where: { id: taskId },
    data: {
      ...(data.title !== undefined ? { title: data.title.trim() } : {}),
      ...(data.dueDate !== undefined ? { dueDate: data.dueDate } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(completedAt !== undefined ? { completedAt } : {}),
    },
  });
}

export async function deleteTask(taskId: string, userId: string) {
  const existing = await getTaskForUser(taskId, userId);
  if (!existing) return false;
  await prisma.task.delete({ where: { id: taskId } });
  return true;
}

/** Pending tasks with due_date strictly before start of today UTC. */
export async function findOverduePendingForUser(userId: string, now: Date = new Date()) {
  const start = startOfTodayUtc(now);
  return prisma.task.findMany({
    where: {
      userId,
      status: TaskStatus.pending,
      dueDate: { lt: start },
    },
    orderBy: { dueDate: "asc" },
  });
}

export async function findPendingForUser(userId: string) {
  return prisma.task.findMany({
    where: { userId, status: TaskStatus.pending },
    orderBy: { dueDate: "asc" },
  });
}

export async function listUsersExcept(userId: string) {
  return prisma.user.findMany({
    where: { NOT: { id: userId } },
    select: { id: true, email: true },
    orderBy: { email: "asc" },
  });
}

export function overdueWhere(userId: string, now: Date): Prisma.TaskWhereInput {
  return {
    userId,
    status: TaskStatus.pending,
    dueDate: { lt: startOfTodayUtc(now) },
  };
}

/** C8 — list tasks for an authorized subject user. */
export const listTasksForUser = listTasksByUser;

/** C8 — pending tasks with due date strictly before start of today UTC. */
export const listPendingOverdue = findOverduePendingForUser;