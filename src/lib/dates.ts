/** Start of today in UTC (exclusive upper bound for overdue comparisons). */
export function startOfTodayUtc(now: Date = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function isOverduePending(
  status: string,
  dueDate: Date | null | undefined,
  now: Date = new Date(),
): boolean {
  if (status !== "pending" || !dueDate) return false;
  const start = startOfTodayUtc(now);
  return dueDate < start;
}

/** Monday 00:00 UTC through Sunday 23:59:59.999 UTC for the week containing `ref`. */
export function weeklyWindowUtc(ref: Date = new Date()): { start: Date; end: Date } {
  const day = ref.getUTCDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const start = new Date(
    Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate() + mondayOffset),
  );
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 7);
  end.setUTCMilliseconds(end.getUTCMilliseconds() - 1);
  return { start, end };
}

export function dailyWindowUtc(ref: Date = new Date()): { start: Date; end: Date } {
  const start = startOfTodayUtc(ref);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  end.setUTCMilliseconds(end.getUTCMilliseconds() - 1);
  return { start, end };
}