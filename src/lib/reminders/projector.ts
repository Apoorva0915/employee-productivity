import { TaskStatus } from "@prisma/client";
import { listPendingOverdue, listTasksForUser } from "@/lib/tasks/repository";

export type InAppReminderItem = {
  taskId: string;
  title: string;
  overdue: boolean;
};

/** Pending-task reminder projection via C8 only (BR4.4). */
export async function projectInAppReminders(
  subjectUserId: string,
  now: Date = new Date(),
): Promise<InAppReminderItem[]> {
  const [tasks, overdueTasks] = await Promise.all([
    listTasksForUser(subjectUserId),
    listPendingOverdue(subjectUserId, now),
  ]);
  const overdueIds = new Set(overdueTasks.map((t) => t.id));
  return tasks
    .filter((t) => t.status === TaskStatus.pending)
    .map((t) => ({
      taskId: t.id,
      title: t.title,
      overdue: overdueIds.has(t.id),
    }));
}