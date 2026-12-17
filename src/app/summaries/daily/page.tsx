"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/shell";

type Summary = {
  completedCount: number;
  pendingCount: number;
  overdueCount: number;
  narrative: string | null;
  bedrockError: boolean;
  completed?: { title: string }[];
  pending?: { title: string }[];
};

async function defaultSignOut() {
  await fetch("/api/auth/logout", { method: "POST" });
  window.location.href = "/login";
}

export default function DailySummaryPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [subjectUserId, setSubjectUserId] = useState("");

  useEffect(() => {
    (async () => {
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();
      if (!session.user) {
        window.location.href = "/login";
        return;
      }
      const uid =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("subjectUserId") ??
            session.user.id
          : session.user.id;
      setSubjectUserId(uid);
      const res = await fetch(
        `/api/summaries/daily?subjectUserId=${encodeURIComponent(uid)}`,
      );
      const data = await res.json();
      setSummary(data);
    })();
  }, []);

  if (!summary) {
    return (
      <AppShell activeNav="daily" onSignOut={defaultSignOut}>
        Loading…
      </AppShell>
    );
  }

  return (
    <AppShell activeNav="daily" onSignOut={defaultSignOut}>
      <h1>Daily summary</h1>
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
          Completed: {summary.completedCount}
        </p>
        <p data-testid="summary-pending-count">Pending: {summary.pendingCount}</p>
        <p data-testid="summary-overdue-count">Overdue: {summary.overdueCount}</p>
        <input
          type="hidden"
          data-testid="summary-subject-user-id"
          value={subjectUserId}
          readOnly
        />
      </div>
    </AppShell>
  );
}
