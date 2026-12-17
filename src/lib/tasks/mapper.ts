import type { Task } from "@prisma/client";
import { isOverduePending } from "@/lib/dates";

export type TaskWithOverdue = Task & { overdue: boolean };

export function mapTaskWithOverdue(task: Task, now: Date = new Date()): TaskWithOverdue {
  return {
    ...task,
    overdue: isOverduePending(task.status, task.dueDate, now),
  };
}

export function mapTasksWithOverdue(tasks: Task[], now: Date = new Date()): TaskWithOverdue[] {
  return tasks.map((task) => mapTaskWithOverdue(task, now));
}