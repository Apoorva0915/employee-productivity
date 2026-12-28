"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/shell";
import { useForecasterAccess } from "@/components/forecaster/useForecasterAccess";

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
  const forecasterAccess = useForecasterAccess(Boolean(subjectUserId));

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
      <AppShell activeNav="daily" onSignOut={defaultSignOut} forecasterAccess={forecasterAccess}>
        <p className="loading-state">Loading…</p>
      </AppShell>
    );
  }

  return (
    <AppShell activeNav="daily" onSignOut={defaultSignOut} forecasterAccess={forecasterAccess}>
      <div className="stack">
        <header className="page-header">
          <h1>Daily summary</h1>
          <p>A concise read of today’s completed, pending, and overdue work.</p>
        </header>

        {summary.bedrockError ? (
          <div className="banner-error" data-testid="summary-bedrock-error">
            AI narrative unavailable; counts below are still accurate.
          </div>
        ) : null}

        <section aria-label="Daily counts">
          <div className="stats-grid">
            <div className="stat">
              <span className="stat-label">Completed</span>
              <span className="stat-value" data-testid="summary-completed-count">
                {summary.completedCount}
              </span>
            </div>
            <div className="stat">
              <span className="stat-label">Pending</span>
              <span className="stat-value" data-testid="summary-pending-count">
                {summary.pendingCount}
              </span>
            </div>
            <div className="stat">
              <span className="stat-label">Overdue</span>
              <span className="stat-value" data-testid="summary-overdue-count">
                {summary.overdueCount}
              </span>
            </div>
          </div>
          <input
            type="hidden"
            data-testid="summary-subject-user-id"
            value={subjectUserId}
            readOnly
          />
        </section>

        {summary.narrative ? (
          <section className="panel">
            <h2>AI summary</h2>
            <p className="narrative" data-testid="summary-narrative">
              {summary.narrative}
            </p>
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
