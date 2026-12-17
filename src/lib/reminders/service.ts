import { ReminderChannel, TaskStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { dailyWindowUtc } from "@/lib/dates";
import { listTasksForUser } from "@/lib/tasks/repository";
import { sendDigestEmail } from "@/lib/email/service";
import { projectInAppReminders, type InAppReminderItem } from "@/lib/reminders/projector";

export type { InAppReminderItem };

export async function getInAppReminders(subjectUserId: string): Promise<InAppReminderItem[]> {
  return projectInAppReminders(subjectUserId);
}

export type DailyDigestContext = {
  triggeredAt: string;
  jobId?: string;
};

export async function hasEmailDigestRunOnUtcDay(
  userId: string,
  dayRef: Date,
): Promise<boolean> {
  const { start, end } = dailyWindowUtc(dayRef);
  const existing = await prisma.reminderRun.findFirst({
    where: {
      userId,
      channel: ReminderChannel.email,
      ranAt: { gte: start, lte: end },
    },
    select: { id: true },
  });
  return existing != null;
}

/** C9 — daily digest for U5 job; idempotent per user per UTC day (BR4.10). */
export async function runDailyDigest(
  ctx: DailyDigestContext,
): Promise<{ sent: number; skipped: number }> {
  const triggeredAt = new Date(ctx.triggeredAt);
  const users = await prisma.user.findMany({ select: { id: true, email: true } });
  let sent = 0;
  let skipped = 0;

  for (const user of users) {
    try {
      const outcome = await runDigestForUser(user.id, user.email, triggeredAt);
      if (outcome === "sent") sent += 1;
      else skipped += 1;
    } catch (err) {
      logDigestError(user.id, ctx.jobId, err);
      skipped += 1;
    }
  }

  return { sent, skipped };
}

async function runDigestForUser(
  userId: string,
  email: string,
  triggeredAt: Date,
): Promise<"sent" | "skipped"> {
  const tasks = await listTasksForUser(userId);
  const pending = tasks.filter((t) => t.status === TaskStatus.pending);
  if (pending.length === 0) {
    return "skipped";
  }

  if (await hasEmailDigestRunOnUtcDay(userId, triggeredAt)) {
    return "skipped";
  }

  const titles = pending.map((t) => t.title);
  await sendDigestEmail(email, titles);

  await prisma.reminderRun.create({
    data: {
      userId,
      channel: ReminderChannel.email,
      payloadSummary: titles.join(", "),
    },
  });

  return "sent";
}

function logDigestError(userId: string, jobId: string | undefined, err: unknown) {
  const detail = err instanceof Error ? err.message : String(err);
  // Structured log placeholder until U7 logger owns digest failures.
  console.error(
    JSON.stringify({
      level: "error",
      event: "digest_user_failed",
      userId,
      jobId,
      detail,
    }),
  );
}