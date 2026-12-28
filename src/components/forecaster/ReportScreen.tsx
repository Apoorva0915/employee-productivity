"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AccessContext, OrgReport, ReportView } from "@/lib/forecaster/types";
import { DataTable, FeedbackBanner, formatMonth, reasonLabel, roleLabel, signed } from "./shared";

const FIGURES = [
  { key: "additions", header: "Additions", numeric: true },
  { key: "deletions", header: "Deletions", numeric: true },
  { key: "net", header: "Net", numeric: true },
];

/** Visual stat cards. The sentence beside them carries the same figures for screen readers. */
function Stats({ items }: { items: Array<{ label: string; value: string | number }> }) {
  return (
    <div className="stats-grid" aria-hidden="true">
      {items.map((item) => (
        <div key={item.label} className="stat">
          <span className="stat-label">{item.label}</span>
          <span className="stat-value">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

type TechnologyOption = { id: string; name: string };

type FilterState = {
  view: ReportView;
  month: string;
  role: string;
  technologyId: string;
  projectId: string;
};

function buildQuery(filters: FilterState): string {
  const params = new URLSearchParams();
  params.set("view", filters.view);
  if (filters.view === "MONTHLY" && filters.month) params.set("month", filters.month);
  if (filters.role) params.set("role", filters.role);
  if (filters.technologyId) params.set("technologyId", filters.technologyId);
  if (filters.projectId) params.set("projectId", filters.projectId);
  return params.toString();
}

const ROLE_OPTIONS = [
  ["", "All roles"],
  ["TL", "Tech Lead"],
  ["DEV", "Developer"],
  ["QA", "QA"],
  ["BA", "Business Analyst"],
  ["SM", "Scrum Master / PM"],
] as const;

export function ReportScreen({ access }: { access: AccessContext }) {
  const firstMonth = access.forecastWindow.months[0]!;
  const [report, setReport] = useState<OrgReport | null>(null);
  const [technologies, setTechnologies] = useState<TechnologyOption[]>([]);
  const [projects, setProjects] = useState<Array<{ id: string; name: string }>>([]);
  const [state, setState] = useState<"loading" | "ready" | "empty" | "error">("loading");
  const [filters, setFilters] = useState<FilterState>({
    view: "MONTHLY",
    month: firstMonth,
    role: "",
    technologyId: "",
    projectId: "",
  });

  const query = useMemo(() => buildQuery(filters), [filters]);

  const loadCatalog = useCallback(async () => {
    const [techRes, projectRes] = await Promise.all([
      fetch("/api/forecaster/technologies"),
      fetch("/api/forecaster/projects"),
    ]);
    if (techRes.ok) {
      const body = (await techRes.json()) as { technologies: TechnologyOption[] };
      setTechnologies(body.technologies.map((row) => ({ id: row.id, name: row.name })));
    }
    if (projectRes.ok) {
      const body = (await projectRes.json()) as { projects: Array<{ id: string; name: string }> };
      setProjects(body.projects.map((row) => ({ id: row.id, name: row.name })));
    }
  }, []);

  const load = useCallback(async () => {
    setState("loading");
    try {
      const res = await fetch(`/api/forecaster/report?${query}`);
      if (res.status === 401) {
        window.location.href = "/login?next=%2Freport";
        return;
      }
      if (!res.ok) {
        setState("error");
        return;
      }
      const body = (await res.json()) as OrgReport;
      setReport(body);
      setState(body.lines.length === 0 ? "empty" : "ready");
    } catch {
      setState("error");
    }
  }, [query]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    void load();
  }, [load]);

  const monthByMonthWithTotal = useMemo(() => {
    if (!report) return [];
    const rows = [...report.monthByMonth];
    const total = report.monthByMonth.reduce(
      (acc, row) => ({
        additions: acc.additions + row.additions,
        deletions: acc.deletions + row.deletions,
        net: acc.net + row.net,
      }),
      { additions: 0, deletions: 0, net: 0 },
    );
    rows.push({ month: "3-month total", ...total });
    return rows;
  }, [report]);

  function clearFilters() {
    setFilters({
      view: "MONTHLY",
      month: firstMonth,
      role: "",
      technologyId: "",
      projectId: "",
    });
  }

  async function exportCsv() {
    const res = await fetch(`/api/forecaster/report.csv?${query}`);
    if (res.status === 401) {
      window.location.href = "/login?next=%2Freport";
      return;
    }
    if (!res.ok) {
      setState("error");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "org-report.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="forecaster-screen" data-testid="report-screen">
      <header className="forecaster-screen-header">
        <h1>Org report</h1>
        <p className="forecaster-lead">Latest submitted forecasts across active projects.</p>
      </header>

      <div className="card forecaster-report-toolbar" data-testid="report-filters">
        <label>
          View
          <select
            data-testid="report-view"
            value={filters.view}
            onChange={(event) =>
              setFilters((current) => ({ ...current, view: event.target.value as ReportView }))
            }
          >
            <option value="MONTHLY">Monthly</option>
            <option value="CONSOLIDATED">3-month consolidated</option>
          </select>
        </label>
        {filters.view === "MONTHLY" ? (
          <label>
            Month
            <select
              data-testid="report-month"
              value={filters.month}
              onChange={(event) => setFilters((current) => ({ ...current, month: event.target.value }))}
            >
              {access.forecastWindow.months.map((month) => (
                <option key={month} value={month}>
                  {formatMonth(month)}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label>
          Role
          <select
            data-testid="report-role"
            value={filters.role}
            onChange={(event) => setFilters((current) => ({ ...current, role: event.target.value }))}
          >
            {ROLE_OPTIONS.map(([value, label]) => (
              <option key={value || "all"} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Technology
          <select
            data-testid="report-technology"
            value={filters.technologyId}
            onChange={(event) =>
              setFilters((current) => ({ ...current, technologyId: event.target.value }))
            }
          >
            <option value="">All technologies</option>
            {technologies.map((tech) => (
              <option key={tech.id} value={tech.id}>
                {tech.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Project
          <select
            data-testid="report-project"
            value={filters.projectId}
            onChange={(event) => setFilters((current) => ({ ...current, projectId: event.target.value }))}
          >
            <option value="">All projects</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>
        <div className="forecaster-actions">
          <button type="button" className="ghost" data-testid="report-clear-filters" onClick={clearFilters}>
            Clear filters
          </button>
          <button type="button" className="secondary" data-testid="report-export-csv" onClick={() => void exportCsv()}>
            Export CSV
          </button>
        </div>
      </div>

      {state === "loading" ? <FeedbackBanner kind="loading" message="Loading report…" /> : null}
      {state === "error" ? (
        <FeedbackBanner
          kind="error"
          message="The org report could not be loaded."
          onRetry={() => void load()}
        />
      ) : null}
      {state === "empty" ? (
        <FeedbackBanner kind="empty" message="There is no submitted data for this selection." />
      ) : null}

      {state === "ready" && report ? (
        <div className="forecaster-stack" data-testid="report-data">
          <section className="forecaster-report-section" data-testid="report-totals">
            <h2>Totals</h2>
            <Stats
              items={[
                { label: "Additions", value: signed(report.totals.additions) },
                { label: "Deletions", value: report.totals.deletions },
                { label: "Net", value: signed(report.totals.net) },
              ]}
            />
            <p className="forecaster-sr">
              Additions {report.totals.additions}, deletions {report.totals.deletions}, net {report.totals.net}
            </p>
          </section>
          <section className="forecaster-report-section" data-testid="report-signal">
            <h2>Hire versus reskill signal</h2>
            <Stats
              items={[
                { label: "Redeploy", value: report.signal.REDEPLOY },
                { label: "Reskill", value: report.signal.RESKILL },
                { label: "Hire", value: report.signal.HIRE },
                { label: "Unclassified", value: report.signal.UNCLASSIFIED },
              ]}
            />
            <p className="forecaster-sr">
              Redeploy {report.signal.REDEPLOY}, Reskill {report.signal.RESKILL}, Hire {report.signal.HIRE},
              Unclassified {report.signal.UNCLASSIFIED}
            </p>
          </section>
          <section className="card">
            <h2>By role</h2>
            <DataTable
              columns={[
                { key: "role", header: "Role" },
                ...FIGURES,
              ]}
              rows={report.byRole}
              renderCell={(row, key) =>
                key === "role" ? roleLabel(row.role) : String(row[key as keyof typeof row] ?? "—")
              }
              emptyLabel="No role totals"
              caption="By role"
            />
          </section>
          <section className="card">
            <h2>By technology</h2>
            <DataTable
              columns={[
                { key: "technology", header: "Technology" },
                { key: "skills", header: "Skills" },
                ...FIGURES,
              ]}
              rows={report.byTechnology}
              emptyLabel="No technology totals"
              caption="By technology"
            />
          </section>
          <section className="card">
            <h2>Month by month</h2>
            <DataTable
              columns={[
                { key: "month", header: "Month" },
                ...FIGURES,
              ]}
              rows={monthByMonthWithTotal}
              emptyLabel="No monthly totals"
              renderCell={(row, key) =>
                key === "month" ? formatMonth(row.month) || row.month : String(row[key as keyof typeof row] ?? "")
              }
              caption="Month by month"
            />
          </section>
          <section className="card">
            <h2>Submitted lines</h2>
            <DataTable
              columns={[
                { key: "month", header: "Month" },
                { key: "projectName", header: "Project" },
                { key: "role", header: "Role" },
                { key: "technology", header: "Technology" },
                { key: "skills", header: "Skills" },
                { key: "change", header: "Change", numeric: true },
                { key: "probability", header: "Probability", numeric: true },
                { key: "reason", header: "Reason" },
              ]}
              rows={report.lines}
              emptyLabel="No submitted lines"
              renderCell={(row, key) => {
                if (key === "skills") return <span data-testid="report-skills-cell">{row.skills ?? "—"}</span>;
                if (key === "month") return formatMonth(row.month);
                if (key === "role") return roleLabel(row.role);
                if (key === "change") return signed(row.change);
                if (key === "probability") return row.probability == null ? "—" : `${row.probability}%`;
                if (key === "reason") return row.reason ? reasonLabel(row.reason) : "—";
                return String(row[key as keyof typeof row] ?? "—");
              }}
              rowKey={(row) => `${row.month}-${row.projectId}-${row.role}-${row.technologyId}-${row.change}`}
              caption="Submitted lines"
            />
          </section>
        </div>
      ) : null}
    </div>
  );
}