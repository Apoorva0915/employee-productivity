"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { AccessContext, ProjectSummary } from "@/lib/forecaster/types";
import { monthStatusLabel } from "@/lib/forecaster/month-status";
import { FeedbackBanner, StatusChip, formatMonth } from "./shared";

const ROLE_LABELS = [
  ["TL", "Tech Lead"],
  ["DEV", "Developer"],
  ["QA", "QA"],
  ["BA", "Business Analyst"],
  ["SM", "Scrum Master / PM"],
] as const;

function introCopy(persona: AccessContext["persona"]): string {
  if (persona === "PROJECT_MANAGER") {
    return "Only projects you own. Open one to see its baseline and add monthly forecasts.";
  }
  if (persona === "MANAGEMENT") {
    return "Every active project. This list is read-only.";
  }
  return "Every active project. Open one to see its baseline and forecasts.";
}

function emptyCopy(persona: AccessContext["persona"]): string {
  if (persona === "PROJECT_MANAGER") {
    return "You do not own any projects yet.";
  }
  return "No active projects are available.";
}

export function ProjectsScreen({ access }: { access: AccessContext }) {
  const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "empty" | "error">("loading");

  const load = useCallback(async () => {
    setState("loading");
    try {
      const res = await fetch("/api/forecaster/projects");
      if (res.status === 401) {
        window.location.href = "/login?next=%2Fprojects";
        return;
      }
      if (!res.ok) {
        setState("error");
        return;
      }
      const body = (await res.json()) as { projects: ProjectSummary[] };
      setProjects(body.projects);
      setState(body.projects.length === 0 ? "empty" : "ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="forecaster-screen" data-testid="projects-screen">
      <header className="forecaster-screen-header">
        <h1>Projects</h1>
        <p className="forecaster-lead">{introCopy(access.persona)}</p>
      </header>

      {state === "loading" ? <FeedbackBanner kind="loading" message="Loading projects…" /> : null}
      {state === "error" ? (
        <FeedbackBanner kind="error" message="Projects could not be loaded." onRetry={() => void load()} />
      ) : null}
      {state === "empty" ? <FeedbackBanner kind="empty" message={emptyCopy(access.persona)} /> : null}

      {state === "ready" && projects ? (
        <ul className="forecaster-project-list">
          {projects.map((project) => (
            <li key={project.id} className="forecaster-project-card" data-testid={`project-row-${project.id}`}>
              <div className="forecaster-project-card-head">
                <div>
                  <h2>
                    <Link href={`/projects/${encodeURIComponent(project.id)}`} data-testid={`project-link-${project.id}`}>
                      {project.name}
                    </Link>
                  </h2>
                  <p className="forecaster-meta">
                    {project.account} · Owner: {project.owner.displayName}
                  </p>
                </div>
                <div className="forecaster-month-chips">
                  {project.months.map((month) => (
                    <span key={month.month} className="forecaster-month-chip-wrap">
                      <span className="forecaster-month-name">{formatMonth(month.month)}</span>
                      <StatusChip status={month.status} label={monthStatusLabel(month)} />
                    </span>
                  ))}
                </div>
              </div>
              <div className="forecaster-role-tiles">
                {ROLE_LABELS.map(([key, label]) => (
                  <RoleTile key={key} label={label} value={project.baselineByRole[key]} />
                ))}
              </div>
              <p className="forecaster-project-tech">
                Technologies: {project.technologies.length > 0 ? project.technologies.join(", ") : "Not set"}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function RoleTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="forecaster-role-tile">
      <span className="forecaster-role-tile-label">{label}</span>
      <span className="forecaster-role-tile-value">{value}</span>
    </div>
  );
}