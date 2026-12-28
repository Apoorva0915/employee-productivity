"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { AccessContext, Tracker } from "@/lib/forecaster/types";
import { monthStatusLabel } from "@/lib/forecaster/month-status";
import { FeedbackBanner, StatusChip, formatMonth } from "./shared";

function cellLabel(month: Tracker["projects"][0]["months"][0]): string {
  return monthStatusLabel({
    month: month.month,
    status: month.status,
    submittedVersion: month.submittedVersion,
    noChange: month.noChange,
  });
}

export function TrackerScreen({ access }: { access: AccessContext }) {
  const [tracker, setTracker] = useState<Tracker | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "empty" | "error">("loading");
  const windowMonths = access.forecastWindow.months;

  const load = useCallback(async () => {
    setState("loading");
    try {
      const res = await fetch("/api/forecaster/tracker");
      if (res.status === 401) {
        window.location.href = "/login?next=%2Ftracker";
        return;
      }
      if (!res.ok) {
        setState("error");
        return;
      }
      const body = (await res.json()) as Tracker;
      setTracker(body);
      setState(body.projects.length === 0 ? "empty" : "ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="forecaster-screen" data-testid="tracker-screen">
      <header className="forecaster-screen-header">
        <h1>Submission tracker</h1>
        <p className="forecaster-lead">Submission status for each active project across the forecast window.</p>
      </header>

      {state === "loading" ? <FeedbackBanner kind="loading" message="Loading tracker…" /> : null}
      {state === "error" ? (
        <FeedbackBanner
          kind="error"
          message="The submission tracker could not be loaded."
          onRetry={() => void load()}
        />
      ) : null}
      {state === "empty" ? <FeedbackBanner kind="empty" message="No active projects." /> : null}

      {state === "ready" && tracker ? (
        <>
          <div className="forecaster-tracker-summary" data-testid="tracker-month-summaries">
            {tracker.months.map((summary) => (
              <p key={summary.month} className="stat" data-testid={`tracker-summary-${summary.month}`}>
                <span className="stat-label">{formatMonth(summary.month)}</span>{" "}
                <span className="forecaster-tracker-count">
                  <strong>{summary.notSubmitted}</strong> of {summary.total} not submitted
                </span>
                <span className="forecaster-progress" aria-hidden="true">
                  <span
                    style={{
                      width: `${summary.total > 0 ? ((summary.total - summary.notSubmitted) / summary.total) * 100 : 0}%`,
                    }}
                  />
                </span>
              </p>
            ))}
          </div>
          <div className="card forecaster-table-region is-card" tabIndex={0} role="region" aria-label="Submission tracker">
            <table className="forecaster-table" data-testid="tracker-table">
              <thead>
                <tr>
                  <th scope="col">Project</th>
                  {windowMonths.map((month) => (
                    <th key={month} scope="col">
                      {formatMonth(month)}
                    </th>
                  ))}
                  <th scope="col">View</th>
                </tr>
              </thead>
              <tbody>
                {tracker.projects.map((project) => (
                  <tr key={project.projectId} data-testid={`tracker-row-${project.projectId}`}>
                    <th scope="row">{project.name}</th>
                    {project.months.map((month) => (
                      <td key={month.month}>
                        <StatusChip status={month.status} label={cellLabel(month)} />
                      </td>
                    ))}
                    <td>
                      <Link
                        className="button secondary small"
                        href={`/projects/${encodeURIComponent(project.projectId)}/forecast/${encodeURIComponent(windowMonths[0])}`}
                        data-testid={`tracker-view-${project.projectId}`}
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
}