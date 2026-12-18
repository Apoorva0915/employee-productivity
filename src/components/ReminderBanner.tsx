"use client";

export type ReminderItem = {
  taskId: string;
  title: string;
  overdue: boolean;
};

type Props = {
  items: ReminderItem[];
};

export function ReminderBanner({ items }: Props) {
  if (items.length === 0) return null;
  const overdueCount = items.filter((i) => i.overdue).length;
  return (
    <div className="banner-warn" data-testid="reminder-banner">
      <strong>Reminders:</strong> {items.length} pending task(s)
      {overdueCount > 0 ? ` (${overdueCount} overdue)` : ""}
      <ul>
        {items.slice(0, 5).map((item) => (
          <li key={item.taskId}>
            {item.title}
            {item.overdue ? " (overdue)" : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}
