"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/shell";

type Summary = {
  completedCount: number;
  pendingCount: number;
  overdueCount: number;
  narrative: string | null;
  bedrockError: boolean;
};

async function defaultSignOut() {
  await fetch("/api/auth/logout", { method: "POST" });
  window.location.href = "/login";
}

export default function WeeklySummaryPage() {
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    (async () => {
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();
      if (!session.user) {
        window.location.href = "/login";
        return;
      }
      const params = new URLSearchParams(window.location.search);
      const uid = params.get("subjectUserId") ?? session.user.id;
      const res = await fetch(
        `/api/summaries/weekly?subjectUserId=${encodeURIComponent(uid)}`,
      );
      const data = await res.json();
      setSummary(data);
    })();
  }, []);

  if (!summary) {
    return (
      <AppShell activeNav="weekly" onSignOut={defaultSignOut}>
        Loading…
      </AppShell>
    );
  }

  return (
    <AppShell activeNav="weekly" onSignOut={defaultSignOut}>
      <h1>Weekly summary</h1>
      {summary.bedrockError ? (
        <div className="banner-error" data-testid="summary-bedrock-error">
          AI narrative unavailable; counts below are still accurate.
        </div>
      ) : null}
      {summary.narrative ? (
        <p data-testid="summary-narrative">{summary.narrative}</p>
      ) : null}
      <div className="card">
        <p data-testid="summary-completed-count">
          Completed this week: {summary.completedCount}
        </p>
        <p data-testid="summary-pending-count">
          Still pending: {summary.pendingCount}
        </p>
        <p data-testid="summary-overdue-count">Overdue: {summary.overdueCount}</p>
      </div>
    </AppShell>
  );
}
