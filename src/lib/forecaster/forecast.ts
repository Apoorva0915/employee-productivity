import type { BaselineRole, ForecastReason, ForecastVersionStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { log } from "@/lib/logger";
import { appendAudit } from "./access";
import { forecastWindow } from "./landing";
import { emptyRoleCounts } from "./projects";
import { containsPersonalData } from "./personal-data";
import {
  AccessConflictError,
  AccessInputError,
  ForecastUnavailableError,
  type BaselineRoleKey,
  type ForecastMonth,
  type ForecastRowInput,
  type ForecastRowView,
  type MonthDisplayStatus,
  type MonthStatusView,
  type PrismaTransaction,
  type RoleTotal,
  type SubmittedForecast,
} from "./types";

const ROLE_KEYS: BaselineRoleKey[] = ["TL", "DEV", "QA", "BA", "SM"];

type VersionRow = {
  id: string;
  role: BaselineRole;
  technologyId: string;
  skills: string;
  change: number;
  probability: number;
  reason: ForecastReason;
};

type VersionWithRows = {
  id: string;
  projectId: string;
  month: string;
  version: number;
  status: ForecastVersionStatus;
  note: string;
  revision: number;
  submittedBy: string | null;
  submittedAt: Date | null;
  rows: VersionRow[];
  submitter?: { id: string; email: string; forecasterPersona: { displayName: string | null } | null } | null;
};

function unavailable(operation: string, err: unknown): never {
  log("error", "forecaster_forecast_unavailable", { operation });
  if (
    err instanceof ForecastUnavailableError ||
    err instanceof AccessConflictError ||
    err instanceof AccessInputError
  ) {
    throw err;
  }
  throw new ForecastUnavailableError();
}

function displayName(email: string, stored?: string | null): string {
  if (stored && stored.trim()) return stored;
  return email.split("@")[0];
}

export function monthInWindow(month: string, windowMonths: readonly string[] = forecastWindow()): boolean {
  return windowMonths.includes(month);
}

function rowView(row: VersionRow): ForecastRowView {
  return {
    id: row.id,
    role: row.role as BaselineRoleKey,
    technologyId: row.technologyId,
    skills: row.skills,
    change: row.change,
    probability: row.probability,
    reason: row.reason as ForecastRowView["reason"],
  };
}

function validateRowInput(row: ForecastRowInput, label: string): void {
  if (!ROLE_KEYS.includes(row.role)) {
    throw new AccessInputError(`${label}: role is invalid`);
  }
  if (!Number.isInteger(row.change) || row.change === 0) {
    throw new AccessInputError(`${label}: change must be a non-zero whole number`);
  }
  if (!Number.isInteger(row.probability) || row.probability < 0 || row.probability > 100) {
    throw new AccessInputError(`${label}: probability must be from 0 to 100`);
  }
  if (row.reason !== "NEW_PROJECT" && row.reason !== "EXISTING_ACCOUNT") {
    throw new AccessInputError(`${label}: reason is invalid`);
  }
  const skills = row.skills ?? "";
  if (skills.length > 500) {
    throw new AccessInputError(`${label}: skills must be at most 500 characters`);
  }
  if (containsPersonalData(skills)) {
    throw new AccessInputError("Personal data must not be entered in skills");
  }
  if (!row.technologyId?.trim()) {
    throw new AccessInputError(`${label}: technology is required`);
  }
}

function validateNote(note: string): void {
  if (note.length > 280) {
    throw new AccessInputError("The note limit is 280 characters");
  }
  if (containsPersonalData(note)) {
    throw new AccessInputError("Personal data must not be entered in the month note");
  }
}

async function loadTechnologyIds(tx: PrismaTransaction): Promise<Set<string>> {
  const rows = await tx.technology.findMany({ select: { id: true } });
  return new Set(rows.map((r) => r.id));
}

async function baselineHeadcount(
  tx: PrismaTransaction,
  projectId: string,
  role: BaselineRoleKey,
  technologyId: string,
): Promise<number> {
  const group = await tx.baselineGroup.findFirst({
    where: { projectId, technologyId },
    include: { roleCounts: true },
  });
  if (!group) return 0;
  const row = group.roleCounts.find((r) => r.role === role);
  return row?.headcount ?? 0;
}

async function latestFinalVersions(
  tx: PrismaTransaction,
  projectId: string,
  months: string[],
): Promise<Map<string, VersionWithRows>> {
  const map = new Map<string, VersionWithRows>();
  if (months.length === 0) return map;
  const finals = await tx.forecastVersion.findMany({
    where: { projectId, month: { in: months }, status: "FINAL" },
    include: { rows: true },
    orderBy: [{ month: "asc" }, { version: "desc" }],
  });
  for (const version of finals) {
    if (!map.has(version.month)) {
      map.set(version.month, version as VersionWithRows);
    }
  }
  return map;
}

function netChangeForRoleTech(rows: VersionRow[], role: BaselineRoleKey, technologyId: string): number {
  return rows
    .filter((r) => r.role === role && r.technologyId === technologyId)
    .reduce((sum, r) => sum + r.change, 0);
}

function netChangeAll(rows: VersionRow[]): number {
  return rows.reduce((sum, r) => sum + r.change, 0);
}

async function projectedHeadcount(
  tx: PrismaTransaction,
  projectId: string,
  month: string,
  role: BaselineRoleKey,
  technologyId: string,
  draftRows: VersionRow[],
  excludeLaterMonths?: boolean,
): Promise<number> {
  const windowMonths = forecastWindow();
  const baseline = await baselineHeadcount(tx, projectId, role, technologyId);
  const earlier = windowMonths.filter((m) => m < month);
  const finals = await latestFinalVersions(tx, projectId, earlier);
  let earlierNet = 0;
  for (const m of earlier) {
    const v = finals.get(m);
    if (v) earlierNet += netChangeForRoleTech(v.rows, role, technologyId);
  }
  const draftNet = netChangeForRoleTech(draftRows, role, technologyId);
  let total = baseline + earlierNet + draftNet;
  if (!excludeLaterMonths) {
    const later = windowMonths.filter((m) => m > month);
    const laterFinals = await latestFinalVersions(tx, projectId, later);
    for (const m of later) {
      const v = laterFinals.get(m);
      if (v) total += netChangeForRoleTech(v.rows, role, technologyId);
    }
  }
  return total;
}

async function assertHeadcountNonNegative(
  tx: PrismaTransaction,
  projectId: string,
  month: string,
  draftRows: VersionRow[],
  rowLabel: string,
): Promise<void> {
  const seen = new Set<string>();
  for (const row of draftRows) {
    const key = `${row.role}:${row.technologyId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const projected = await projectedHeadcount(
      tx,
      projectId,
      month,
      row.role as BaselineRoleKey,
      row.technologyId,
      draftRows,
      false,
    );
    if (projected < 0) {
      throw new AccessInputError(`Release on ${rowLabel} would make headcount negative for this role and technology`);
    }
  }
}

async function roleTotalsForMonth(
  tx: PrismaTransaction,
  projectId: string,
  month: string,
  versionRows: VersionRow[],
): Promise<RoleTotal[]> {
  const windowMonths = forecastWindow();
  const project = await tx.project.findUnique({
    where: { id: projectId },
    include: {
      baselineGroups: { include: { roleCounts: true } },
    },
  });
  const currentByRole = emptyRoleCounts();
  if (project) {
    for (const group of project.baselineGroups) {
      for (const rc of group.roleCounts) {
        currentByRole[rc.role as BaselineRoleKey] += rc.headcount;
      }
    }
  }
  const earlier = windowMonths.filter((m) => m < month);
  const finals = await latestFinalVersions(tx, projectId, earlier);
  const earlierNetByRole = emptyRoleCounts();
  for (const m of earlier) {
    const v = finals.get(m);
    if (!v) continue;
    for (const row of v.rows) {
      earlierNetByRole[row.role as BaselineRoleKey] += row.change;
    }
  }
  const changeByRole = emptyRoleCounts();
  for (const row of versionRows) {
    changeByRole[row.role as BaselineRoleKey] += row.change;
  }
  return ROLE_KEYS.map((role) => ({
    role,
    current: currentByRole[role],
    change: changeByRole[role],
    after: currentByRole[role] + earlierNetByRole[role] + changeByRole[role],
  }));
}

function monthDisplayStatus(
  draft: VersionWithRows | null,
  latestFinal: VersionWithRows | null,
): MonthDisplayStatus {
  if (latestFinal) return "SUBMITTED";
  if (draft) return "DRAFT_ONLY";
  return "NOT_STARTED";
}

function toForecastMonth(
  projectId: string,
  month: string,
  editable: boolean,
  draft: VersionWithRows | null,
  latestFinal: VersionWithRows | null,
  roleTotals: RoleTotal[],
): ForecastMonth {
  const shown = draft ?? latestFinal;
  const status = monthDisplayStatus(draft, latestFinal);
  if (!shown) {
    return {
      projectId,
      month,
      status: "NOT_STARTED",
      editable,
      revision: 0,
      version: 1,
      versionStatus: "DRAFT",
      note: "",
      rows: [],
      roleTotals,
    };
  }
  const result: ForecastMonth = {
    projectId,
    month,
    status,
    editable,
    revision: shown.revision,
    version: shown.version,
    versionStatus: shown.status,
    note: shown.note,
    rows: shown.rows.map(rowView),
    roleTotals,
  };
  if (shown.status === "FINAL" && shown.submittedBy && shown.submittedAt && shown.submitter) {
    result.submittedBy = {
      userId: shown.submittedBy,
      displayName: displayName(shown.submitter.email, shown.submitter.forecasterPersona?.displayName),
    };
    result.submittedAt = shown.submittedAt.toISOString();
  }
  return result;
}

async function loadVersions(
  tx: PrismaTransaction,
  projectId: string,
  month: string,
): Promise<{ draft: VersionWithRows | null; latestFinal: VersionWithRows | null }> {
  const versions = await tx.forecastVersion.findMany({
    where: { projectId, month },
    include: {
      rows: { orderBy: { id: "asc" } },
      submitter: { include: { forecasterPersona: true } },
    },
    orderBy: { version: "desc" },
  });
  const draft = (versions.find((v) => v.status === "DRAFT") as VersionWithRows | undefined) ?? null;
  const latestFinal = (versions.find((v) => v.status === "FINAL") as VersionWithRows | undefined) ?? null;
  return { draft, latestFinal };
}

async function ensureEditable(month: string, editable: boolean): Promise<void> {
  if (!monthInWindow(month)) {
    throw new AccessInputError("This month is outside the forecast window and cannot be edited");
  }
  if (!editable) {
    throw new AccessConflictError("This forecast month cannot be edited");
  }
}

async function bumpRevision(tx: PrismaTransaction, versionId: string, expectedRevision: number): Promise<number> {
  const updated = await tx.forecastVersion.updateMany({
    where: { id: versionId, revision: expectedRevision },
    data: { revision: { increment: 1 } },
  });
  if (updated.count !== 1) {
    throw new AccessConflictError("The draft changed after it was loaded");
  }
  const current = await tx.forecastVersion.findUnique({ where: { id: versionId } });
  return current?.revision ?? expectedRevision + 1;
}

async function getOrCreateDraft(
  tx: PrismaTransaction,
  projectId: string,
  month: string,
  expectedRevision: number,
): Promise<VersionWithRows> {
  const { draft, latestFinal } = await loadVersions(tx, projectId, month);
  if (draft) {
    if (draft.revision !== expectedRevision) {
      throw new AccessConflictError("The draft changed after it was loaded");
    }
    return draft;
  }
  if (expectedRevision !== 0) {
    throw new AccessConflictError("The draft changed after it was loaded");
  }
  const versionNumber = latestFinal ? latestFinal.version + 1 : 1;
  const created = await tx.forecastVersion.create({
    data: {
      projectId,
      month,
      version: versionNumber,
      status: "DRAFT",
      note: latestFinal?.note ?? "",
      revision: 0,
    },
    include: { rows: true, submitter: { include: { forecasterPersona: true } } },
  });
  return created as VersionWithRows;
}

async function buildMonthResponse(
  tx: PrismaTransaction,
  projectId: string,
  month: string,
  canEdit: boolean,
): Promise<ForecastMonth> {
  const { draft, latestFinal } = await loadVersions(tx, projectId, month);
  const shown = draft ?? latestFinal;
  const editable = canEdit && monthInWindow(month) && (!shown || shown.status === "DRAFT");
  const roleTotals = await roleTotalsForMonth(tx, projectId, month, shown?.rows ?? []);
  return toForecastMonth(projectId, month, editable, draft, latestFinal, roleTotals);
}

export async function openForecastMonth(
  projectId: string,
  month: string,
  canEdit: boolean,
): Promise<ForecastMonth> {
  try {
    return await prisma.$transaction((tx) => buildMonthResponse(tx, projectId, month, canEdit));
  } catch (err) {
    unavailable("openForecastMonth", err);
  }
}

export async function addForecastRows(
  actorUserId: string,
  projectId: string,
  month: string,
  revision: number,
  rows: ForecastRowInput[],
  canEdit: boolean,
): Promise<ForecastMonth> {
  try {
    return await prisma.$transaction(async (tx) => {
      await ensureEditable(month, canEdit);
      const techIds = await loadTechnologyIds(tx);
      for (let i = 0; i < rows.length; i += 1) {
        const label = `Row ${i + 1}`;
        validateRowInput(rows[i], label);
        if (!techIds.has(rows[i].technologyId)) {
          throw new AccessInputError(`${label}: technology is not on the seeded list`);
        }
      }
      const draft = await getOrCreateDraft(tx, projectId, month, revision);
      const plannedRows: VersionRow[] = [...draft.rows];
      for (let i = 0; i < rows.length; i += 1) {
        const input = rows[i];
        plannedRows.push({
          id: `planned-${i}`,
          role: input.role,
          technologyId: input.technologyId,
          skills: input.skills ?? "",
          change: input.change,
          probability: input.probability,
          reason: input.reason,
        });
      }
      await assertHeadcountNonNegative(tx, projectId, month, plannedRows, "a row");
      for (let i = 0; i < rows.length; i += 1) {
        const input = rows[i];
        const row = await tx.forecastRow.create({
          data: {
            forecastVersionId: draft.id,
            role: input.role,
            technologyId: input.technologyId,
            skills: input.skills ?? "",
            change: input.change,
            probability: input.probability,
            reason: input.reason,
          },
        });
        await appendAudit(tx, {
          actorUserId,
          action: "ROW_ADD",
          projectId,
          month,
          line: row.id,
          before: null,
          after: rowView(row),
        });
      }
      await bumpRevision(tx, draft.id, draft.revision);
      return buildMonthResponse(tx, projectId, month, canEdit);
    });
  } catch (err) {
    unavailable("addForecastRows", err);
  }
}

export async function updateForecastRow(
  actorUserId: string,
  projectId: string,
  month: string,
  rowId: string,
  revision: number,
  row: ForecastRowInput,
  canEdit: boolean,
): Promise<ForecastMonth> {
  try {
    return await prisma.$transaction(async (tx) => {
      await ensureEditable(month, canEdit);
      validateRowInput(row, "Row");
      const techIds = await loadTechnologyIds(tx);
      if (!techIds.has(row.technologyId)) {
        throw new AccessInputError("Row: technology is not on the seeded list");
      }
      const draft = await getOrCreateDraft(tx, projectId, month, revision);
      const existing = draft.rows.find((r) => r.id === rowId);
      if (!existing) throw new AccessInputError("Row not found on this draft");
      const before = rowView(existing);
      const updated = await tx.forecastRow.update({
        where: { id: rowId },
        data: {
          role: row.role,
          technologyId: row.technologyId,
          skills: row.skills ?? "",
          change: row.change,
          probability: row.probability,
          reason: row.reason,
        },
      });
      const nextRows = draft.rows.map((r) => (r.id === rowId ? updated : r));
      await assertHeadcountNonNegative(tx, projectId, month, nextRows, before.role);
      await appendAudit(tx, {
        actorUserId,
        action: "ROW_EDIT",
        projectId,
        month,
        line: rowId,
        before,
        after: rowView(updated),
      });
      await bumpRevision(tx, draft.id, draft.revision);
      return buildMonthResponse(tx, projectId, month, canEdit);
    });
  } catch (err) {
    unavailable("updateForecastRow", err);
  }
}

export async function removeForecastRow(
  actorUserId: string,
  projectId: string,
  month: string,
  rowId: string,
  revision: number,
  canEdit: boolean,
): Promise<ForecastMonth> {
  try {
    return await prisma.$transaction(async (tx) => {
      await ensureEditable(month, canEdit);
      const draft = await getOrCreateDraft(tx, projectId, month, revision);
      const existing = draft.rows.find((r) => r.id === rowId);
      if (!existing) throw new AccessInputError("Row not found on this draft");
      await tx.forecastRow.delete({ where: { id: rowId } });
      await appendAudit(tx, {
        actorUserId,
        action: "ROW_REMOVE",
        projectId,
        month,
        line: rowId,
        before: rowView(existing),
        after: null,
      });
      await bumpRevision(tx, draft.id, draft.revision);
      return buildMonthResponse(tx, projectId, month, canEdit);
    });
  } catch (err) {
    unavailable("removeForecastRow", err);
  }
}

export async function saveForecastNote(
  actorUserId: string,
  projectId: string,
  month: string,
  revision: number,
  note: string,
  canEdit: boolean,
): Promise<ForecastMonth> {
  try {
    return await prisma.$transaction(async (tx) => {
      await ensureEditable(month, canEdit);
      validateNote(note);
      const draft = await getOrCreateDraft(tx, projectId, month, revision);
      const before = { note: draft.note };
      await tx.forecastVersion.update({
        where: { id: draft.id },
        data: { note },
      });
      await appendAudit(tx, {
        actorUserId,
        action: "NOTE_SAVE",
        projectId,
        month,
        before,
        after: { note },
      });
      await bumpRevision(tx, draft.id, draft.revision);
      return buildMonthResponse(tx, projectId, month, canEdit);
    });
  } catch (err) {
    unavailable("saveForecastNote", err);
  }
}

export async function submitForecastMonth(
  actorUserId: string,
  projectId: string,
  month: string,
  revision: number,
  canEdit: boolean,
  note?: string,
): Promise<ForecastMonth> {
  try {
    return await prisma.$transaction(async (tx) => {
      await ensureEditable(month, canEdit);
      if (note !== undefined) validateNote(note);
      await tx.$queryRaw`SELECT id FROM forecast_versions WHERE project_id = ${projectId} AND month = ${month} AND status = 'DRAFT' FOR UPDATE`;
      let { draft, latestFinal } = await loadVersions(tx, projectId, month);
      if (!draft && latestFinal) {
        return buildMonthResponse(tx, projectId, month, canEdit);
      }
      if (!draft) {
        if (revision !== 0) {
          throw new AccessConflictError("The draft changed after it was loaded");
        }
        draft = await getOrCreateDraft(tx, projectId, month, 0);
      }
      if (draft.revision !== revision) {
        throw new AccessConflictError("The draft changed after it was loaded");
      }
      if (draft.status === "FINAL") {
        return buildMonthResponse(tx, projectId, month, canEdit);
      }
      const rows = draft.rows;
      if (note !== undefined && note !== draft.note) {
        await tx.forecastVersion.update({ where: { id: draft.id }, data: { note } });
      }
      await assertHeadcountNonNegative(tx, projectId, month, rows, "a row");
      const before = { status: draft.status, version: draft.version };
      await tx.forecastVersion.update({
        where: { id: draft.id },
        data: {
          status: "FINAL",
          submittedBy: actorUserId,
          submittedAt: new Date(),
          ...(note !== undefined ? { note } : {}),
        },
      });
      await appendAudit(tx, {
        actorUserId,
        action: "SUBMIT",
        projectId,
        month,
        before,
        after: { status: "FINAL", version: draft.version },
      });
      return buildMonthResponse(tx, projectId, month, canEdit);
    });
  } catch (err) {
    unavailable("submitForecastMonth", err);
  }
}

export async function reviseForecastMonth(
  actorUserId: string,
  projectId: string,
  month: string,
  canEdit: boolean,
): Promise<ForecastMonth> {
  try {
    return await prisma.$transaction(async (tx) => {
      await ensureEditable(month, canEdit);
      const { draft, latestFinal } = await loadVersions(tx, projectId, month);
      if (draft) {
        throw new AccessConflictError("A revision draft already exists");
      }
      if (!latestFinal) {
        throw new AccessConflictError("There is no submitted version to revise");
      }
      const copied = await tx.forecastVersion.create({
        data: {
          projectId,
          month,
          version: latestFinal.version + 1,
          status: "DRAFT",
          note: latestFinal.note,
          revision: 0,
          rows: {
            create: latestFinal.rows.map((row) => ({
              role: row.role,
              technologyId: row.technologyId,
              skills: row.skills,
              change: row.change,
              probability: row.probability,
              reason: row.reason,
            })),
          },
        },
      });
      await appendAudit(tx, {
        actorUserId,
        action: "REVISE",
        projectId,
        month,
        before: { version: latestFinal.version },
        after: { version: copied.version },
      });
      return buildMonthResponse(tx, projectId, month, canEdit);
    });
  } catch (err) {
    unavailable("reviseForecastMonth", err);
  }
}

export async function listMonthStatuses(
  projectIds: string[],
  months: string[],
): Promise<MonthStatusView[]> {
  try {
    if (projectIds.length === 0) return [];
    const requested = new Set(months);
    const rows = await prisma.forecastVersion.findMany({
      where: { projectId: { in: projectIds } },
      include: { rows: true },
      orderBy: [{ projectId: "asc" }, { month: "asc" }, { version: "desc" }],
    });
    const byProjectMonth = new Map<string, VersionWithRows[]>();
    for (const row of rows) {
      const key = `${row.projectId}:${row.month}`;
      const list = byProjectMonth.get(key) ?? [];
      list.push(row as VersionWithRows);
      byProjectMonth.set(key, list);
    }
    const results: MonthStatusView[] = [];
    const emitted = new Set<string>();

    for (const projectId of projectIds) {
      for (const month of months) {
        const key = `${projectId}:${month}`;
        emitted.add(key);
        const versions = byProjectMonth.get(key) ?? [];
        const draft = versions.some((v) => v.status === "DRAFT");
        const latestFinal = versions.find((v) => v.status === "FINAL") ?? null;
        if (!latestFinal && !draft) {
          results.push({
            projectId,
            month,
            status: "NOT_STARTED",
            submittedVersion: null,
            hasDraft: false,
            noChange: false,
            netChange: 0,
          });
          continue;
        }
        if (latestFinal) {
          const net = netChangeAll(latestFinal.rows);
          results.push({
            projectId,
            month,
            status: "SUBMITTED",
            submittedVersion: latestFinal.version,
            hasDraft: draft,
            noChange: net === 0,
            netChange: net,
          });
          continue;
        }
        const draftVersion = versions.find((v) => v.status === "DRAFT")!;
        const net = netChangeAll(draftVersion.rows);
        results.push({
          projectId,
          month,
          status: "DRAFT_ONLY",
          submittedVersion: null,
          hasDraft: true,
          noChange: false,
          netChange: net,
        });
      }
      for (const [key, versions] of byProjectMonth) {
        if (!key.startsWith(`${projectId}:`)) continue;
        const month = key.split(":")[1]!;
        if (requested.has(month)) continue;
        const fullKey = `${projectId}:${month}`;
        if (emitted.has(fullKey)) continue;
        emitted.add(fullKey);
        const draft = versions.some((v) => v.status === "DRAFT");
        const latestFinal = versions.find((v) => v.status === "FINAL") ?? null;
        if (!latestFinal && !draft) continue;
        if (latestFinal) {
          const net = netChangeAll(latestFinal.rows);
          results.push({
            projectId,
            month,
            status: "SUBMITTED",
            submittedVersion: latestFinal.version,
            hasDraft: draft,
            noChange: net === 0,
            netChange: net,
          });
        } else {
          const draftVersion = versions.find((v) => v.status === "DRAFT")!;
          const net = netChangeAll(draftVersion.rows);
          results.push({
            projectId,
            month,
            status: "DRAFT_ONLY",
            submittedVersion: null,
            hasDraft: true,
            noChange: false,
            netChange: net,
          });
        }
      }
    }
    return results;
  } catch (err) {
    log("error", "forecaster_month_status_failed", { operation: "listMonthStatuses" });
    throw new ForecastUnavailableError();
  }
}

export async function listLatestSubmitted(months: string[]): Promise<SubmittedForecast[]> {
  try {
    if (months.length === 0) return [];
    const rows = await prisma.forecastVersion.findMany({
      where: { month: { in: months }, status: "FINAL" },
      include: { rows: { orderBy: { id: "asc" } } },
      orderBy: [{ projectId: "asc" }, { month: "asc" }, { version: "desc" }],
    });
    const seen = new Set<string>();
    const results: SubmittedForecast[] = [];
    for (const version of rows) {
      const key = `${version.projectId}:${version.month}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({
        projectId: version.projectId,
        month: version.month,
        version: version.version,
        status: "FINAL",
        note: version.note,
        rows: version.rows.map(rowView),
      });
    }
    return results;
  } catch (err) {
    unavailable("listLatestSubmitted", err);
  }
}

/** Submit demo forecast inside an existing transaction (seed). */
export async function seedPhoenixForecastMonth(
  tx: PrismaTransaction,
  actorUserId: string,
  projectId: string,
): Promise<"created" | "unchanged"> {
  const month = forecastWindow()[0];
  const existingFinal = await tx.forecastVersion.findFirst({
    where: { projectId, status: "FINAL" },
  });
  if (existingFinal) return "unchanged";

  const techNames = {
    java: "tech-java",
    react: "tech-react",
    manual: "tech-manual-testing",
    dotnet: "tech-dot-net",
  };
  const version = await tx.forecastVersion.create({
    data: {
      projectId,
      month,
      version: 1,
      status: "DRAFT",
      note: "",
      revision: 0,
      rows: {
        create: [
          {
            role: "DEV",
            technologyId: techNames.java,
            skills: "",
            change: 1,
            probability: 80,
            reason: "NEW_PROJECT",
          },
          {
            role: "DEV",
            technologyId: techNames.react,
            skills: "",
            change: 1,
            probability: 80,
            reason: "NEW_PROJECT",
          },
          {
            role: "QA",
            technologyId: techNames.manual,
            skills: "",
            change: 1,
            probability: 80,
            reason: "NEW_PROJECT",
          },
          {
            role: "DEV",
            technologyId: techNames.dotnet,
            skills: "",
            change: -1,
            probability: 80,
            reason: "EXISTING_ACCOUNT",
          },
        ],
      },
    },
    include: { rows: true },
  });
  await tx.forecastVersion.update({
    where: { id: version.id },
    data: { status: "FINAL", submittedBy: actorUserId, submittedAt: new Date() },
  });
  await appendAudit(tx, {
    actorUserId,
    action: "SUBMIT",
    projectId,
    month,
    before: { status: "DRAFT", version: 1 },
    after: { status: "FINAL", version: 1 },
  });
  return "created";
}