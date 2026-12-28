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
};

async function defaultSignOut() {
  await fetch("/api/auth/logout", { method: "POST" });
  window.location.href = "/login";
}

export default function WeeklySummaryPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const forecasterAccess = useForecasterAccess(signedIn);

  useEffect(() => {
    (async () => {
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();
      if (!session.user) {
        window.location.href = "/login";
        return;
      }
      setSignedIn(true);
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
      <AppShell activeNav="weekly" onSignOut={defaultSignOut} forecasterAccess={forecasterAccess}>
        <p className="loading-state">Loading…</p>
      </AppShell>
    );
  }

  return (
    <AppShell activeNav="weekly" onSignOut={defaultSignOut} forecasterAccess={forecasterAccess}>
      <div className="stack">
        <header className="page-header">
          <h1>Weekly summary</h1>
          <p>Your week at a glance — progress, leftovers, and overdue work.</p>
        </header>

        {summary.bedrockError ? (
          <div className="banner-error" data-testid="summary-bedrock-error">
            AI narrative unavailable; counts below are still accurate.
          </div>
        ) : null}

        <section aria-label="Weekly counts">
          <div className="stats-grid">
            <div className="stat">
              <span className="stat-label">Completed this week</span>
              <span className="stat-value" data-testid="summary-completed-count">
                {summary.completedCount}
              </span>
            </div>
            <div className="stat">
              <span className="stat-label">Still pending</span>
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
