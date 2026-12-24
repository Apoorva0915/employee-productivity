import type { BaselineRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { log } from "@/lib/logger";
import { getAccessContext } from "./access";
import { forecastWindow } from "./landing";
import { contributions } from "./registry";
import {
  CatalogUnavailableError,
  type BaselineRoleKey,
  type MonthEntry,
  type MonthStatusView,
  type Persona,
  type ProjectActivity,
  type ProjectBaseline,
  type ProjectSummary,
  type RoleCounts,
  type TechnologyView,
} from "./types";

const ROLE_KEYS: BaselineRoleKey[] = ["TL", "DEV", "QA", "BA", "SM"];

export function emptyRoleCounts(): RoleCounts {
  return { TL: 0, DEV: 0, QA: 0, BA: 0, SM: 0 };
}

function displayNameOf(email: string, stored?: string | null): string {
  if (stored && stored.trim()) return stored;
  return email.split("@")[0];
}

function sumRoles(groups: Array<{ roleCounts: Array<{ role: BaselineRole; headcount: number }> }>): RoleCounts {
  const totals = emptyRoleCounts();
  for (const group of groups) {
    for (const row of group.roleCounts) {
      totals[row.role as BaselineRoleKey] += row.headcount;
    }
  }
  return totals;
}

function roleCountsOf(rows: Array<{ role: BaselineRole; headcount: number }>): RoleCounts {
  const counts = emptyRoleCounts();
  for (const row of rows) {
    counts[row.role as BaselineRoleKey] = row.headcount;
  }
  return counts;
}

export { monthStatusLabel } from "./month-status";

function notStartedMonths(projectIds: string[], months: string[]): MonthStatusView[] {
  const views: MonthStatusView[] = [];
  for (const projectId of projectIds) {
    for (const month of months) {
      views.push({
        projectId,
        month,
        status: "NOT_STARTED",
        submittedVersion: null,
        hasDraft: false,
        noChange: false,
      });
    }
  }
  return views;
}

async function loadMonthStatuses(projectIds: string[], months: string[]): Promise<MonthStatusView[]> {
  const provider = contributions().monthStatus;
  if (!provider) {
    throw new CatalogUnavailableError("Month status is not available");
  }
  try {
    return await provider(projectIds, months);
  } catch (err) {
    log("error", "forecaster_month_status_failed", { operation: "loadMonthStatuses" });
    if (err instanceof CatalogUnavailableError) throw err;
    throw new CatalogUnavailableError("Month status is unavailable");
  }
}

function toMonthEntry(view: MonthStatusView): MonthEntry {
  const entry: MonthEntry = {
    month: view.month,
    status: view.status,
    submittedVersion: view.submittedVersion,
    hasDraft: view.hasDraft,
    noChange: view.noChange,
  };
  if (view.netChange !== undefined) entry.netChange = view.netChange;
  return entry;
}

function monthsForProject(
  views: MonthStatusView[],
  projectId: string,
  windowMonths: string[],
): { months: MonthEntry[]; earlierMonths: MonthEntry[] } {
  const windowSet = new Set(windowMonths);
  const byMonth = new Map(views.filter((v) => v.projectId === projectId).map((v) => [v.month, v]));
  const months = windowMonths.map((month) => toMonthEntry(byMonth.get(month) ?? notStartedMonths([projectId], [month])[0]));
  const earlierMonths: MonthEntry[] = [];
  for (const view of views) {
    if (view.projectId !== projectId) continue;
    if (windowSet.has(view.month)) continue;
    if (view.status === "NOT_STARTED") continue;
    earlierMonths.push(toMonthEntry(view));
  }
  earlierMonths.sort((a, b) => a.month.localeCompare(b.month));
  return { months, earlierMonths };
}

type ProjectRow = {
  id: string;
  name: string;
  account: string;
  active: boolean;
  updatedAt: Date;
  baselineGroups: Array<{
    skills: string[];
    updatedAt: Date;
    technology: { id: string; name: string };
    roleCounts: Array<{ role: BaselineRole; headcount: number }>;
  }>;
  ownership: {
    ownerUserId: string;
    owner: { email: string; forecasterPersona: { displayName: string | null } | null };
  } | null;
};

const projectInclude = {
  baselineGroups: {
    include: {
      technology: true,
      roleCounts: true,
    },
    orderBy: { technology: { name: "asc" as const } },
  },
  ownership: {
    include: {
      owner: { include: { forecasterPersona: true } },
    },
  },
};

function unavailable(operation: string, err: unknown): never {
  log("error", "forecaster_projects_unavailable", { operation });
  if (err instanceof CatalogUnavailableError) throw err;
  throw new CatalogUnavailableError();
}

async function visibleProjectIds(userId: string, persona: Persona): Promise<string[]> {
  if (persona === "MANAGEMENT" || persona === "SYSTEM_ADMIN") {
    const rows = await prisma.project.findMany({
      where: { active: true },
      select: { id: true },
      orderBy: { name: "asc" },
    });
    return rows.map((row) => row.id);
  }
  const owned = await prisma.projectOwnership.findMany({
    where: { ownerUserId: userId },
    select: { projectId: true },
  });
  if (owned.length === 0) return [];
  const active = await prisma.project.findMany({
    where: { id: { in: owned.map((row) => row.projectId) }, active: true },
    select: { id: true },
    orderBy: { name: "asc" },
  });
  return active.map((row) => row.id);
}

function ownerOf(project: ProjectRow): { userId: string; displayName: string } {
  const ownership = project.ownership;
  if (!ownership) {
    return { userId: "", displayName: "—" };
  }
  return {
    userId: ownership.ownerUserId,
    displayName: displayNameOf(
      ownership.owner.email,
      ownership.owner.forecasterPersona?.displayName,
    ),
  };
}

function technologiesOf(project: ProjectRow): string[] {
  return project.baselineGroups.map((group) => group.technology.name);
}

function canEditForecasts(persona: Persona): boolean {
  return persona === "PROJECT_MANAGER" || persona === "SYSTEM_ADMIN";
}

function toSummary(
  project: ProjectRow,
  months: MonthEntry[],
  persona: Persona,
): ProjectSummary {
  return {
    id: project.id,
    name: project.name,
    account: project.account,
    owner: ownerOf(project),
    baselineByRole: sumRoles(project.baselineGroups),
    technologies: technologiesOf(project),
    months,
    updatedAt: project.updatedAt.toISOString(),
    canEditForecasts: canEditForecasts(persona),
  };
}

async function loadProjects(ids: string[]): Promise<ProjectRow[]> {
  if (ids.length === 0) return [];
  return prisma.project.findMany({
    where: { id: { in: ids }, active: true },
    include: projectInclude,
    orderBy: { name: "asc" },
  });
}

export async function resolveProjectActivity(projectId: string): Promise<ProjectActivity> {
  const provider = contributions().projectActivity;
  if (!provider) return "unknown";
  try {
    return await provider(projectId);
  } catch (err) {
    unavailable("resolveProjectActivity", err);
  }
}

export async function listVisibleProjects(userId: string): Promise<ProjectSummary[]> {
  try {
    const decision = await getAccessContext(userId);
    if (!decision.ok) throw new CatalogUnavailableError();
    const persona = decision.context.persona;
    if (persona === "NONE") return [];
    const ids = await visibleProjectIds(userId, persona);
    const projects = await loadProjects(ids);
    const windowMonths = [...decision.context.forecastWindow.months];
    const statusViews = await loadMonthStatuses(
      projects.map((p) => p.id),
      windowMonths,
    );
    return projects.map((project) => {
      const { months } = monthsForProject(statusViews, project.id, windowMonths);
      return toSummary(project, months, persona);
    });
  } catch (err) {
    unavailable("listVisibleProjects", err);
  }
}

export async function getProjectBaseline(userId: string, projectId: string): Promise<ProjectBaseline> {
  try {
    const decision = await getAccessContext(userId);
    if (!decision.ok) throw new CatalogUnavailableError();
    const persona = decision.context.persona;
    const project = await prisma.project.findFirst({
      where: { id: projectId, active: true },
      include: projectInclude,
    });
    if (!project) throw new CatalogUnavailableError("Project not found");
    const windowMonths = [...decision.context.forecastWindow.months];
    const statusViews = await loadMonthStatuses([projectId], windowMonths);
    const { months, earlierMonths } = monthsForProject(statusViews, projectId, windowMonths);
    const summary = toSummary(project, months, persona);
    const baseline = project.baselineGroups.map((group) => ({
      technologyId: group.technology.id,
      technology: group.technology.name,
      skills: [...group.skills],
      headcount: roleCountsOf(group.roleCounts),
    }));
    const latestGroupUpdate = project.baselineGroups.reduce<Date | null>((max, group) => {
    if (!max || group.updatedAt > max) return group.updatedAt;
    return max;
  }, null);
    const updatedAt = (latestGroupUpdate && latestGroupUpdate > project.updatedAt
      ? latestGroupUpdate
      : project.updatedAt
    ).toISOString();
    return {
      ...summary,
      updatedAt,
      baseline,
      ...(earlierMonths.length > 0 ? { earlierMonths } : {}),
    };
  } catch (err) {
    unavailable("getProjectBaseline", err);
  }
}

export async function listTechnologies(userId: string, projectId?: string): Promise<TechnologyView[]> {
  try {
    const decision = await getAccessContext(userId);
    if (!decision.ok) throw new CatalogUnavailableError();
    let baselineTechIds: Set<string> | null = null;
    if (projectId) {
      const groups = await prisma.baselineGroup.findMany({
        where: { projectId },
        select: { technologyId: true },
      });
      baselineTechIds = new Set(groups.map((g) => g.technologyId));
    }
    const rows = await prisma.technology.findMany({
      include: { skillSuggestions: { orderBy: { skill: "asc" } } },
      orderBy: { name: "asc" },
    });
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      skillSuggestions: row.skillSuggestions.map((s) => s.skill),
      ...(baselineTechIds ? { usedOnProject: baselineTechIds.has(row.id) } : {}),
    }));
  } catch (err) {
    unavailable("listTechnologies", err);
  }
}

export async function listAdjacency(): Promise<
  Array<{
    fromTechnologyId: string;
    toTechnologyId: string;
    effortDays: number;
    difficulty: "Low" | "Medium" | "High";
  }>
> {
  try {
    const rows = await prisma.skillAdjacency.findMany({
      select: {
        fromTechnologyId: true,
        toTechnologyId: true,
        effortDays: true,
        difficulty: true,
      },
    });
    return rows.map((row) => ({
      fromTechnologyId: row.fromTechnologyId,
      toTechnologyId: row.toTechnologyId,
      effortDays: row.effortDays,
      difficulty: row.difficulty,
    }));
  } catch (err) {
    unavailable("listAdjacency", err);
  }
}

export async function listOwnedProjects(userId: string): Promise<Array<{ id: string; name: string }>> {
  try {
    const rows = await prisma.projectOwnership.findMany({
      where: { ownerUserId: userId },
      include: { project: { select: { id: true, name: true, active: true } } },
      orderBy: { projectId: "asc" },
    });
    return rows
      .filter((row) => row.project?.active)
      .map((row) => ({ id: row.project!.id, name: row.project!.name }));
  } catch (err) {
    unavailable("listOwnedProjects", err);
  }
}

export async function listActiveProjects(): Promise<Array<{ id: string; name: string }>> {
  try {
    const rows = await prisma.project.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
    return rows;
  } catch (err) {
    unavailable("listActiveProjects", err);
  }
}

export async function projectActivityFromStore(projectId: string): Promise<ProjectActivity> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { active: true },
  });
  if (!project) return "unknown";
  return project.active ? "active" : "inactive";
}