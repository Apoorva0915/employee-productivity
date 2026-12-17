import { TaskStatus } from "@prisma/client";
import { dailyWindowUtc, weeklyWindowUtc } from "@/lib/dates";
import { listPendingOverdue, listTasksForUser } from "@/lib/tasks/repository";

export type SummaryListItem = {
  id: string;
  title: string;
  completedAt?: string | null;
  dueDate?: string | null;
};

export type AggregatedSummary = {
  period: "daily" | "weekly";
  start: string;
  end: string;
  completedCount: number;
  pendingCount: number;
  overdueCount: number;
  completed: SummaryListItem[];
  pending: SummaryListItem[];
};

/** Window counts (+ optional lists) from C8 only — no Prisma Task in U6. */
export async function aggregateSummaryForUser(
  subjectUserId: string,
  period: "daily" | "weekly",
  ref: Date = new Date(),
): Promise<AggregatedSummary> {
  const window = period === "daily" ? dailyWindowUtc(ref) : weeklyWindowUtc(ref);
  const [tasks, overdueTasks] = await Promise.all([
    listTasksForUser(subjectUserId),
    listPendingOverdue(subjectUserId, ref),
  ]);

  const completed = tasks.filter(
    (t) =>
      t.status === TaskStatus.completed &&
      t.completedAt &&
      t.completedAt >= window.start &&
      t.completedAt <= window.end,
  );
  const pending = tasks.filter((t) => t.status === TaskStatus.pending);

  return {
    period,
    start: window.start.toISOString(),
    end: window.end.toISOString(),
    completedCount: completed.length,
    pendingCount: pending.length,
    overdueCount: overdueTasks.length,
    completed: completed.map((t) => ({
      id: t.id,
      title: t.title,
      completedAt: t.completedAt ? t.completedAt.toISOString() : null,
    })),
    pending: pending.map((t) => ({
      id: t.id,
      title: t.title,
      dueDate: t.dueDate ? t.dueDate.toISOString().slice(0, 10) : null,
    })),
  };
}
