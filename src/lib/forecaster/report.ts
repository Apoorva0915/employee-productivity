import { log } from "@/lib/logger";
import { forecastWindow } from "./landing";
import { listLatestSubmitted, listMonthStatuses } from "./forecast";
import { listActiveProjects } from "./projects";
import { contributions } from "./registry";
import {
  AccessInputError,
  ReportUnavailableError,
  type BaselineRoleKey,
  type ChangeTotals,
  type HireSignal,
  type MatcherResult,
  type MonthStatusView,
  type MonthTotal,
  type OrgReport,
  type ReportFilters,
  type ReportLine,
  type ReportRoleTotal,
  type ReportView,
  type SubmittedForecast,
  type TechnologyTotal,
  type Tracker,
  type TrackerProjectMonth,
} from "./types";

const ROLE_KEYS: BaselineRoleKey[] = ["TL", "DEV", "QA", "BA", "SM"];

export const REPORT_REQUEST_BUDGET_MS = 2000;

function emptySignal(): HireSignal {
  return { REDEPLOY: 0, RESKILL: 0, HIRE: 0, UNCLASSIFIED: 0 };
}

function totalsOf(changes: number[]): ChangeTotals {
  let additions = 0;
  let deletions = 0;
  for (const change of changes) {
    if (change > 0) additions += change;
    else if (change < 0) deletions += change;
  }
  return { additions, deletions, net: additions + deletions };
}

function isSubmitted(view: MonthStatusView): boolean {
  return view.status === "SUBMITTED";
}

async function monthStatuses(projectIds: string[], months: string[]): Promise<MonthStatusView[]> {
  const provider = contributions().monthStatus;
  if (provider) {
    return provider(projectIds, months);
  }
  return listMonthStatuses(projectIds, months);
}

export async function getTracker(windowMonths: readonly string[] = forecastWindow()): Promise<Tracker> {
  const projects = await listActiveProjects();
  const months = [...windowMonths];
  const statuses =
    projects.length === 0 ? [] : await monthStatuses(projects.map((p) => p.id), months);
  const byKey = new Map(statuses.map((s) => [`${s.projectId}:${s.month}`, s]));

  const summaries = months.map((month) => {
    let notSubmitted = 0;
    for (const project of projects) {
      const status = byKey.get(`${project.id}:${month}`);
      if (!status || !isSubmitted(status)) notSubmitted += 1;
    }
    return { month, notSubmitted, total: projects.length };
  });

  const trackerProjects = projects.map((project) => {
    const projectMonths: TrackerProjectMonth[] = months.map((month) => {
      const status = byKey.get(`${project.id}:${month}`);
      if (!status) {
        return {
          month,
          status: "NOT_STARTED" as const,
          submittedVersion: null,
          noChange: false,
        };
      }
      return {
        month,
        status: status.status,
        submittedVersion: status.submittedVersion,
        noChange: status.noChange,
      };
    });
    return { projectId: project.id, name: project.name, months: projectMonths };
  });

  return { months: summaries, projects: trackerProjects };
}

export async function trackerNavigationCount(
  windowMonths: readonly string[] = forecastWindow(),
): Promise<number> {
  const projects = await listActiveProjects();
  const firstMonth = windowMonths[0];
  if (!firstMonth || projects.length === 0) return projects.length;
  const statuses = await monthStatuses(
    projects.map((p) => p.id),
    [firstMonth],
  );
  const byKey = new Map(statuses.map((s) => [s.projectId, s]));
  let notSubmitted = 0;
  for (const project of projects) {
    const status = byKey.get(project.id);
    if (!status || !isSubmitted(status)) notSubmitted += 1;
  }
  return notSubmitted;
}

export async function navigationCountProvider(
  _userId: string,
): Promise<{ linkId: "tracker"; count: number }> {
  const count = await trackerNavigationCount();
  return { linkId: "tracker", count };
}

export function parseReportQuery(
  params: URLSearchParams,
  windowMonths: readonly string[],
): { view: ReportView; filters: ReportFilters } {
  const viewRaw = params.get("view") ?? "MONTHLY";
  if (viewRaw !== "MONTHLY" && viewRaw !== "CONSOLIDATED") {
    throw new AccessInputError("view is invalid");
  }
  const view = viewRaw as ReportView;
  const filters: ReportFilters = {};
  const month = params.get("month");
  if (month) {
    if (!windowMonths.includes(month)) {
      throw new AccessInputError("month is invalid");
    }
    filters.month = month;
  }
  const role = params.get("role");
  if (role) {
    if (!ROLE_KEYS.includes(role as BaselineRoleKey)) {
      throw new AccessInputError("role is invalid");
    }
    filters.role = role as BaselineRoleKey;
  }
  const technologyId = params.get("technologyId");
  if (technologyId) filters.technologyId = technologyId;
  const projectId = params.get("projectId");
  if (projectId) filters.projectId = projectId;
  return { view, filters };
}

type TechnologyNameMap = Map<string, string>;

function activeSubmitted(
  submitted: SubmittedForecast[],
  activeIds: Set<string>,
): SubmittedForecast[] {
  return submitted.filter((entry) => activeIds.has(entry.projectId));
}

function flattenRows(
  submitted: SubmittedForecast[],
  projectNames: Map<string, string>,
  techNames: TechnologyNameMap,
): ReportLine[] {
  const lines: ReportLine[] = [];
  for (const forecast of submitted) {
    for (const row of forecast.rows) {
      lines.push({
        month: forecast.month,
        projectId: forecast.projectId,
        projectName: projectNames.get(forecast.projectId),
        role: row.role,
        technologyId: row.technologyId,
        technology: techNames.get(row.technologyId),
        skills: row.skills,
        change: row.change,
        probability: row.probability,
        reason: row.reason,
      });
    }
  }
  return lines;
}

function periodMonths(view: ReportView, filters: ReportFilters, windowMonths: readonly string[]): string[] {
  if (view === "CONSOLIDATED") return [...windowMonths];
  const month = filters.month ?? windowMonths[0]!;
  return [month];
}

function matchesDimensionFilters(line: ReportLine, filters: ReportFilters): boolean {
  if (filters.role && line.role !== filters.role) return false;
  if (filters.technologyId && line.technologyId !== filters.technologyId) return false;
  if (filters.projectId && line.projectId !== filters.projectId) return false;
  return true;
}

function lineMatchesFilters(line: ReportLine, filters: ReportFilters, period: Set<string>): boolean {
  if (!period.has(line.month)) return false;
  return matchesDimensionFilters(line, filters);
}

function signalFromPairs(
  pairs: MatcherResult["pairs"],
  filters: ReportFilters,
  period: Set<string>,
  additions: number,
): HireSignal {
  const signal = emptySignal();
  let covered = 0;
  for (const pair of pairs) {
    const { demand, label, quantity } = pair;
    if (!period.has(demand.month)) continue;
    if (filters.role && demand.role !== filters.role) continue;
    if (filters.technologyId && demand.technologyId !== filters.technologyId) continue;
    if (filters.projectId && demand.projectId !== filters.projectId) continue;
    if (quantity <= 0) continue;
    signal[label] += quantity;
    covered += quantity;
  }
  const remainder = additions - covered;
  if (remainder > 0) signal.UNCLASSIFIED += remainder;
  return signal;
}

function signalUnclassified(additions: number): HireSignal {
  return { REDEPLOY: 0, RESKILL: 0, HIRE: 0, UNCLASSIFIED: additions };
}

export async function runMatcherWithDeadline(
  submitted: SubmittedForecast[],
  remainingMs: number,
): Promise<MatcherResult> {
  const provider = contributions().matcher;
  if (!provider) {
    throw new ReportUnavailableError("Matcher is not registered");
  }
  if (remainingMs <= 0) {
    throw new ReportUnavailableError("Matcher deadline exceeded");
  }
  let discard = false;
  const matcherPromise = provider(submitted).then((result) => {
    if (discard) return null;
    return result;
  });
  const timer = new Promise<null>((resolve) => {
    setTimeout(() => {
      discard = true;
      resolve(null);
    }, remainingMs);
  });
  const raced = await Promise.race([matcherPromise, timer]);
  if (raced === null) {
    throw new ReportUnavailableError("Matcher is unavailable");
  }
  return raced;
}

export type BuildOrgReportOptions = {
  remainingMs?: number;
  technologyNames: TechnologyNameMap;
};

export async function buildOrgReport(
  view: ReportView,
  filters: ReportFilters,
  windowMonths: readonly string[],
  options: BuildOrgReportOptions,
): Promise<OrgReport> {
  const started = Date.now();
  const projects = await listActiveProjects();
  const activeIds = new Set(projects.map((p) => p.id));
  const projectNames = new Map(projects.map((p) => [p.id, p.name]));
  const submittedAll = activeSubmitted(await listLatestSubmitted([...windowMonths]), activeIds);

  const resolvedFilters: ReportFilters = { ...filters };
  if (view === "MONTHLY" && !resolvedFilters.month) {
    resolvedFilters.month = windowMonths[0];
  }

  let matcherResult: MatcherResult | null = null;
  const matcherRegistered = Boolean(contributions().matcher);
  if (matcherRegistered) {
    const remaining = (options.remainingMs ?? REPORT_REQUEST_BUDGET_MS) - (Date.now() - started);
    try {
      matcherResult = await runMatcherWithDeadline(submittedAll, remaining);
    } catch (err) {
      if (err instanceof ReportUnavailableError) throw err;
      throw new ReportUnavailableError("Matcher is unavailable");
    }
  }

  const period = new Set(periodMonths(view, resolvedFilters, windowMonths));
  const allLines = flattenRows(submittedAll, projectNames, options.technologyNames);
  const lines = allLines.filter((line) => lineMatchesFilters(line, resolvedFilters, period));
  const changes = lines.map((line) => line.change);
  const totals = totalsOf(changes);

  const byRole: ReportRoleTotal[] = ROLE_KEYS.map((role) => {
    const roleChanges = lines.filter((line) => line.role === role).map((line) => line.change);
    return { role, ...totalsOf(roleChanges) };
  });

  const techMap = new Map<string, TechnologyTotal>();
  for (const line of lines) {
    const key = line.technologyId;
    const existing = techMap.get(key) ?? {
      technologyId: line.technologyId,
      technology: line.technology ?? line.technologyId,
      skills: "",
      additions: 0,
      deletions: 0,
      net: 0,
    };
    if (line.change > 0) existing.additions += line.change;
    else if (line.change < 0) existing.deletions += line.change;
    existing.net += line.change;
    const skill = line.skills?.trim();
    if (skill) {
      const parts = new Set(
        existing.skills
          ? existing.skills.split(", ").filter(Boolean)
          : [],
      );
      parts.add(skill);
      existing.skills = [...parts].join(", ");
    }
    techMap.set(key, existing);
  }
  const byTechnology = [...techMap.values()].sort((a, b) => a.technology.localeCompare(b.technology));

  const monthByMonth: MonthTotal[] = windowMonths.map((month) => {
    const monthLines = allLines.filter(
      (line) => line.month === month && matchesDimensionFilters(line, resolvedFilters),
    );
    return { month, ...totalsOf(monthLines.map((line) => line.change)) };
  });

  const signal =
    matcherRegistered && matcherResult
      ? signalFromPairs(matcherResult.pairs, resolvedFilters, period, totals.additions)
      : signalUnclassified(totals.additions);

  return {
    view,
    filters: resolvedFilters,
    totals,
    signal,
    byRole,
    byTechnology,
    monthByMonth,
    lines,
  };
}

export function logReportTiming(route: string, startedMs: number, actorUserId?: string): void {
  const elapsed = Date.now() - startedMs;
  log("info", "forecaster_report_request", { route, actorUserId, durationMs: elapsed });
  if (elapsed >= REPORT_REQUEST_BUDGET_MS) {
    log("warn", "forecaster_report_over_budget", { route, actorUserId, durationMs: elapsed });
  }
}