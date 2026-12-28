"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { AccessContext, MonthEntry, ProjectBaseline } from "@/lib/forecaster/types";
import { monthStatusLabel } from "@/lib/forecaster/month-status";
import { FeedbackBanner, StatusChip, formatMonth, formatWhen } from "./shared";

const ROLE_LABELS = [
  ["TL", "Tech Lead"],
  ["DEV", "Developer"],
  ["QA", "QA"],
  ["BA", "Business Analyst"],
  ["SM", "Scrum Master / PM"],
] as const;

function forecastTargetId(project: ProjectBaseline, windowMonths: string[]): string | null {
  for (const month of windowMonths) {
    const entry = project.months.find((m) => m.month === month);
    if (entry && entry.status !== "SUBMITTED") return month;
  }
  return windowMonths[windowMonths.length - 1] ?? null;
}

function monthChip(entry: MonthEntry, viewOnly?: boolean) {
  const label =
    entry.netChange !== undefined && entry.status === "SUBMITTED"
      ? `${monthStatusLabel(entry)} (${entry.netChange >= 0 ? "+" : ""}${entry.netChange})`
      : monthStatusLabel(entry);
  return (
    <span key={entry.month} className="forecaster-month-chip-wrap">
      <span className="forecaster-month-name">
        {formatMonth(entry.month)}
        {viewOnly ? " (view only)" : ""}
      </span>
      <StatusChip status={entry.status} label={label} />
    </span>
  );
}

export function ProjectBaselineScreen({
  access,
  projectId,
}: {
  access: AccessContext;
  projectId: string;
}) {
  const [project, setProject] = useState<ProjectBaseline | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "empty" | "error">("loading");
  const windowMonths = access.forecastWindow.months;

  const load = useCallback(async () => {
    setState("loading");
    try {
      const res = await fetch(`/api/forecaster/projects/${encodeURIComponent(projectId)}`);
      if (res.status === 401) {
        window.location.href = `/login?next=${encodeURIComponent(`/projects/${projectId}`)}`;
        return;
      }
      if (res.status === 403 || res.status === 404) {
        window.location.href = `/denied?page=projects&project=${encodeURIComponent(projectId)}`;
        return;
      }
      if (!res.ok) {
        setState("error");
        return;
      }
      const body = (await res.json()) as ProjectBaseline;
      setProject(body);
      const noBaseline = body.baseline.length === 0;
      setState(noBaseline ? "empty" : "ready");
    } catch {
      setState("error");
    }
  }, [projectId]);

  useEffect(() => {
    void load();
  }, [load]);

  const forecastMonth = useMemo(
    () => (project ? forecastTargetId(project, [...windowMonths]) : null),
    [project, windowMonths],
  );

  const readOnly = access.persona === "MANAGEMENT";

  return (
    <div className="forecaster-screen" data-testid="project-baseline-screen">
      <header className="forecaster-screen-header">
        <Link href="/projects" className="back-link" data-testid="back-to-projects">
          ← Projects
        </Link>
        {project ? (
          <>
            <div className="forecaster-title-row">
              <h1>{project.name}</h1>
              {!readOnly && forecastMonth && project.canEditForecasts ? (
                <Link
                  href={`/projects/${encodeURIComponent(projectId)}/forecast/${encodeURIComponent(forecastMonth)}`}
                  className="button"
                  data-testid="forecast-action"
                >
                  Open monthly forecast
                </Link>
              ) : null}
            </div>
            <p className="forecaster-lead">
              {project.account} · Owner: {project.owner.displayName}
              {readOnly ? " · Forecasts are read-only." : project.canEditForecasts ? " · You can edit forecasts." : ""}
            </p>
            <p className="forecaster-meta">Baseline last updated {formatWhen(project.updatedAt)}</p>
          </>
        ) : (
          <h1>Project baseline</h1>
        )}
      </header>

      {state === "loading" ? <FeedbackBanner kind="loading" message="Loading baseline…" /> : null}
      {state === "error" ? (
        <FeedbackBanner
          kind="error"
          message="This project's baseline could not be loaded."
          onRetry={() => void load()}
        />
      ) : null}

      {project && (state === "ready" || state === "empty") ? (
        <>
          {state === "empty" ? <FeedbackBanner kind="empty" message="The baseline is not set." /> : null}

          <div className="forecaster-role-tiles" data-testid="baseline-role-tiles">
            {ROLE_LABELS.map(([key, label]) => (
              <div key={key} className="forecaster-role-tile">
                <span className="forecaster-role-tile-label">{label}</span>
                <span className="forecaster-role-tile-value">{project.baselineByRole[key]}</span>
              </div>
            ))}
          </div>

          <section className="card forecaster-baseline-groups">
            <h2>Technology groups</h2>
            {project.baseline.length === 0 ? (
              <p>No technology groups on this baseline.</p>
            ) : (
              <ul>
                {project.baseline.map((group) => (
                  <li key={group.technologyId} data-testid={`baseline-group-${group.technologyId}`}>
                    <h3>{group.technology}</h3>
                    <p className="forecaster-meta">
                      Skills:{" "}
                      {group.skills.length > 0 ? group.skills.join(", ") : "No skills specified"}
                    </p>
                    <div className="forecaster-role-tiles forecaster-role-tiles-inline">
                      {ROLE_LABELS.map(([key, label]) => (
                        <div key={key} className="forecaster-role-tile">
                          <span className="forecaster-role-tile-label">{label}</span>
                          <span className="forecaster-role-tile-value">{group.headcount[key]}</span>
                        </div>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card forecaster-month-section">
            <h2>Forecast window</h2>
            <div className="forecaster-month-chips">{project.months.map((entry) => monthChip(entry))}</div>
          </section>

          {project.earlierMonths && project.earlierMonths.length > 0 ? (
            <section className="card forecaster-month-section" data-testid="earlier-months">
              <h2>Earlier months</h2>
              <div className="forecaster-month-chips">
                {project.earlierMonths.map((entry) => monthChip(entry, true))}
              </div>
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  );
}