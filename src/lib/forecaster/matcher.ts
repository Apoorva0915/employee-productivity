import { log } from "@/lib/logger";
import { listLatestSubmitted } from "./forecast";
import { listAdjacency, listActiveProjects } from "./projects";
import {
  ForecastUnavailableError,
  CatalogUnavailableError,
  type BaselineRoleKey,
  type MatcherDemand,
  type MatcherLabel,
  type MatcherPair,
  type MatcherResult,
  type SubmittedForecast,
} from "./types";

const ROLE_ORDER: BaselineRoleKey[] = ["TL", "DEV", "QA", "BA", "SM"];
const ROLE_RANK = new Map(ROLE_ORDER.map((role, index) => [role, index]));

export const MATCHER_REQUEST_BUDGET_MS = 2000;

type PersonSlot = MatcherDemand & { kind: "demand" | "release" };

type ReleaseSlot = MatcherDemand & { used: boolean };

type AdjacencyRow = {
  fromTechnologyId: string;
  toTechnologyId: string;
  effortDays: number;
  difficulty: "Low" | "Medium" | "High";
};

function monthRank(month: string, windowMonths: readonly string[]): number {
  const index = windowMonths.indexOf(month);
  return index >= 0 ? index : windowMonths.length;
}

function compareDemand(a: MatcherDemand, b: MatcherDemand, windowMonths: readonly string[]): number {
  const monthDiff = monthRank(a.month, windowMonths) - monthRank(b.month, windowMonths);
  if (monthDiff !== 0) return monthDiff;
  if (a.projectId !== b.projectId) return a.projectId.localeCompare(b.projectId);
  const roleDiff = (ROLE_RANK.get(a.role) ?? 99) - (ROLE_RANK.get(b.role) ?? 99);
  if (roleDiff !== 0) return roleDiff;
  if (a.technologyId !== b.technologyId) return a.technologyId.localeCompare(b.technologyId);
  return (a.rowId ?? "").localeCompare(b.rowId ?? "");
}

function compareForecasts(
  a: SubmittedForecast,
  b: SubmittedForecast,
  windowMonths: readonly string[],
): number {
  const monthDiff = monthRank(a.month, windowMonths) - monthRank(b.month, windowMonths);
  if (monthDiff !== 0) return monthDiff;
  return a.projectId.localeCompare(b.projectId);
}

function compareRows(
  a: { role: BaselineRoleKey; technologyId: string; id: string },
  b: { role: BaselineRoleKey; technologyId: string; id: string },
): number {
  const roleDiff = (ROLE_RANK.get(a.role) ?? 99) - (ROLE_RANK.get(b.role) ?? 99);
  if (roleDiff !== 0) return roleDiff;
  if (a.technologyId !== b.technologyId) return a.technologyId.localeCompare(b.technologyId);
  return a.id.localeCompare(b.id);
}

function flattenPeople(submitted: SubmittedForecast[], windowMonths: readonly string[]): PersonSlot[] {
  const forecasts = [...submitted].sort((a, b) => compareForecasts(a, b, windowMonths));
  const people: PersonSlot[] = [];
  for (const forecast of forecasts) {
    const rows = [...forecast.rows].sort(compareRows);
    for (const row of rows) {
      const count = Math.abs(row.change);
      if (count === 0) continue;
      const base: MatcherDemand = {
        month: forecast.month,
        projectId: forecast.projectId,
        role: row.role,
        technologyId: row.technologyId,
        skills: row.skills ?? "",
        rowId: row.id,
      };
      const kind: PersonSlot["kind"] = row.change > 0 ? "demand" : "release";
      for (let index = 0; index < count; index += 1) {
        people.push({ ...base, kind });
      }
    }
  }
  return people;
}

function adjacencyLookup(rows: AdjacencyRow[]): Map<string, AdjacencyRow> {
  const map = new Map<string, AdjacencyRow>();
  for (const row of rows) {
    map.set(`${row.fromTechnologyId}:${row.toTechnologyId}`, row);
  }
  return map;
}

function pickRelease(
  releases: ReleaseSlot[],
  demand: MatcherDemand,
  preference: "redeploy" | "reskill" | "unclassified",
  adjacency: Map<string, AdjacencyRow>,
  windowMonths: readonly string[],
): { index: number; effortDays?: number; difficulty?: "Low" | "Medium" | "High" } | null {
  const candidates: Array<{ index: number; effortDays?: number; difficulty?: "Low" | "Medium" | "High" }> = [];
  for (let index = 0; index < releases.length; index += 1) {
    const release = releases[index];
    if (release.used || release.role !== demand.role) continue;
    if (preference === "redeploy") {
      if (release.technologyId === demand.technologyId) candidates.push({ index });
    } else if (preference === "reskill") {
      if (release.technologyId === demand.technologyId) continue;
      const edge = adjacency.get(`${release.technologyId}:${demand.technologyId}`);
      if (edge) {
        candidates.push({ index, effortDays: edge.effortDays, difficulty: edge.difficulty });
      }
    } else {
      if (release.technologyId === demand.technologyId) continue;
      if (adjacency.has(`${release.technologyId}:${demand.technologyId}`)) continue;
      candidates.push({ index });
    }
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) =>
    compareDemand(releases[a.index], releases[b.index], windowMonths),
  );
  return candidates[0] ?? null;
}

function pairKey(pair: MatcherPair): string {
  const source = pair.source;
  return [
    pair.demand.month,
    pair.demand.projectId,
    pair.demand.role,
    pair.demand.technologyId,
    pair.demand.skills,
    pair.label,
    source?.month ?? "",
    source?.projectId ?? "",
    source?.role ?? "",
    source?.technologyId ?? "",
    source?.skills ?? "",
    pair.effortDays ?? "",
    pair.difficulty ?? "",
  ].join("|");
}

function leftoverKey(release: MatcherDemand): string {
  return [release.month, release.projectId, release.role, release.technologyId, release.skills].join("|");
}

function toPublicDemand(demand: MatcherDemand): MatcherDemand {
  const { rowId: _rowId, ...rest } = demand;
  return { ...rest, skills: rest.skills ?? "" };
}

export function matchPeople(
  submitted: SubmittedForecast[],
  windowMonths: readonly string[],
  adjacencyRows: AdjacencyRow[],
): MatcherResult {
  const adjacency = adjacencyLookup(adjacencyRows);
  const flattened = flattenPeople(submitted, windowMonths);
  const demands = flattened.filter((person) => person.kind === "demand");
  const releases: ReleaseSlot[] = flattened
    .filter((person) => person.kind === "release")
    .map(({ kind: _kind, ...release }) => ({ ...release, used: false }));

  const rawPairs: MatcherPair[] = [];
  for (const demand of demands) {
    let label: MatcherLabel = "HIRE";
    let source: MatcherDemand | undefined;
    let effortDays: number | undefined;
    let difficulty: "Low" | "Medium" | "High" | undefined;

    const redeploy = pickRelease(releases, demand, "redeploy", adjacency, windowMonths);
    if (redeploy) {
      label = "REDEPLOY";
      releases[redeploy.index].used = true;
      source = { ...releases[redeploy.index] };
    } else {
      const reskill = pickRelease(releases, demand, "reskill", adjacency, windowMonths);
      if (reskill) {
        label = "RESKILL";
        releases[reskill.index].used = true;
        source = { ...releases[reskill.index] };
        effortDays = reskill.effortDays;
        difficulty = reskill.difficulty;
      } else {
        const unclassified = pickRelease(releases, demand, "unclassified", adjacency, windowMonths);
        if (unclassified) {
          label = "UNCLASSIFIED";
          releases[unclassified.index].used = true;
          source = { ...releases[unclassified.index] };
        }
      }
    }

    rawPairs.push({
      demand: toPublicDemand(demand),
      label,
      quantity: 1,
      ...(source ? { source: toPublicDemand(source) } : {}),
      ...(effortDays != null ? { effortDays } : {}),
      ...(difficulty ? { difficulty } : {}),
    });
  }

  const grouped = new Map<string, MatcherPair>();
  for (const pair of rawPairs) {
    const key = pairKey(pair);
    const existing = grouped.get(key);
    if (existing) {
      existing.quantity += 1;
    } else {
      grouped.set(key, { ...pair });
    }
  }

  const leftoverMap = new Map<string, MatcherDemand & { quantity: number }>();
  for (const release of releases) {
    if (release.used) continue;
    const key = leftoverKey(release);
    const existing = leftoverMap.get(key);
    if (existing) {
      existing.quantity += 1;
    } else {
      leftoverMap.set(key, { ...toPublicDemand(release), quantity: 1 });
    }
  }

  return {
    pairs: [...grouped.values()].sort((a, b) => compareDemand(a.demand, b.demand, windowMonths)),
    leftoverReleases: [...leftoverMap.values()].sort((a, b) => compareDemand(a, b, windowMonths)),
  };
}

export async function matchSubmittedForecasts(submitted: SubmittedForecast[]): Promise<MatcherResult> {
  const adjacencyRows = await listAdjacency();
  const months = [...new Set(submitted.map((entry) => entry.month))].sort();
  return matchPeople(submitted, months, adjacencyRows);
}

export function activeSubmitted(
  submitted: SubmittedForecast[],
  activeIds: Set<string>,
): SubmittedForecast[] {
  return submitted.filter((entry) => activeIds.has(entry.projectId));
}

export async function loadMatcherResult(windowMonths: readonly string[]): Promise<MatcherResult> {
  let projects;
  try {
    projects = await listActiveProjects();
  } catch (err) {
    if (err instanceof CatalogUnavailableError) throw err;
    throw new CatalogUnavailableError("Projects are unavailable");
  }
  const activeIds = new Set(projects.map((project) => project.id));
  let submitted: SubmittedForecast[];
  try {
    submitted = await listLatestSubmitted([...windowMonths]);
  } catch (err) {
    if (err instanceof ForecastUnavailableError) throw err;
    throw new ForecastUnavailableError("Forecasts are unavailable");
  }
  const scoped = activeSubmitted(submitted, activeIds);
  const adjacencyRows = await listAdjacency();
  return matchPeople(scoped, windowMonths, adjacencyRows);
}

export function matcherIsEmpty(result: MatcherResult): boolean {
  const hasDemand = result.pairs.some((pair) => pair.quantity > 0);
  const hasRelease = result.leftoverReleases.some((entry) => entry.quantity > 0);
  return !hasDemand && !hasRelease;
}

export function logMatcherTiming(startedMs: number, actorUserId?: string): void {
  const elapsed = Date.now() - startedMs;
  log("info", "forecaster_matcher_request", { actorUserId, durationMs: elapsed });
  if (elapsed >= MATCHER_REQUEST_BUDGET_MS) {
    log("warn", "forecaster_matcher_over_budget", { actorUserId, durationMs: elapsed });
  }
}