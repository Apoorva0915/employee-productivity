import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { log } from "@/lib/logger";
import { contributions } from "./registry";
import { chooseLandingPath, forecastWindow, homePathFor, linksFor, pageAllowed } from "./landing";
import { containsPersonalData } from "./personal-data";
import {
  AccessConflictError,
  AccessInputError,
  AccessNotFoundError,
  AccessUnavailableError,
  type AccessContext,
  type AccessDecision,
  type AuditAction,
  type ExistingRole,
  type ForecasterPage,
  type Persona,
  type PrismaTransaction,
  type ProjectActivity,
} from "./types";

export { forecastWindow } from "./landing";

function displayNameOf(email: string, stored?: string | null): string {
  if (stored && stored.trim()) return stored;
  return email.split("@")[0];
}

function personaOf(role: ExistingRole, stored?: "PROJECT_MANAGER" | "MANAGEMENT" | null): Persona {
  if (role === "pilot_admin") return "SYSTEM_ADMIN";
  if (stored === "PROJECT_MANAGER" || stored === "MANAGEMENT") return stored;
  return "NONE";
}

function unavailable(operation: string, err: unknown): never {
  log("error", "forecaster_access_unavailable", { operation });
  if (err instanceof AccessUnavailableError) throw err;
  throw new AccessUnavailableError();
}

async function readContext(userId: string): Promise<AccessContext | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { forecasterPersona: true },
  });
  if (!user) return null;
  const persona = personaOf(user.role, user.forecasterPersona?.persona);
  let trackerCount: number | null | undefined;
  const countProvider = contributions().navigationCount;
  if (countProvider && (persona === "MANAGEMENT" || persona === "SYSTEM_ADMIN")) {
    try {
      const counted = await countProvider(userId);
      trackerCount = counted ? counted.count : null;
    } catch {
      trackerCount = null;
    }
  }
  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: displayNameOf(user.email, user.forecasterPersona?.displayName),
      role: user.role,
    },
    persona,
    homePath: homePathFor(persona),
    links: linksFor(persona, trackerCount),
    forecastWindow: { timeZone: "Asia/Kolkata", months: forecastWindow() },
  };
}

export async function getAccessContext(userId: string): Promise<AccessDecision> {
  const started = Date.now();
  try {
    const context = await readContext(userId);
    if (!context) {
      return { ok: false, status: 401, detail: "Authentication required" };
    }
    log("info", "forecaster_access_decision", {
      operation: "getAccessContext",
      userId,
      durationMs: Date.now() - started,
    });
    return { ok: true, context };
  } catch (err) {
    unavailable("getAccessContext", err);
  }
}

export async function authorizePage(userId: string, page: ForecasterPage): Promise<AccessDecision> {
  const started = Date.now();
  try {
    const decision = await getAccessContext(userId);
    if (!decision.ok) return decision;
    if (!pageAllowed(decision.context.persona, page)) {
      log("warn", "forecaster_access_denied", {
        operation: "authorizePage",
        userId,
        page,
        status: 403,
        durationMs: Date.now() - started,
      });
      return { ok: false, status: 403, detail: "This persona cannot open this page" };
    }
    log("info", "forecaster_access_decision", {
      operation: "authorizePage",
      userId,
      page,
      durationMs: Date.now() - started,
    });
    return decision;
  } catch (err) {
    unavailable("authorizePage", err);
  }
}

async function projectActivity(projectId: string): Promise<ProjectActivity> {
  const provider = contributions().projectActivity;
  if (!provider) return "unknown";
  try {
    return await provider(projectId);
  } catch (err) {
    unavailable("projectActivity", err);
  }
}

export async function authorizeProject(
  userId: string,
  projectId: string,
  action: "view" | "edit",
): Promise<AccessDecision> {
  const started = Date.now();
  try {
    const decision = await getAccessContext(userId);
    if (!decision.ok) return decision;
    const persona = decision.context.persona;
    if (persona === "NONE") {
      log("warn", "forecaster_access_denied", { operation: "authorizeProject", userId, projectId, status: 403 });
      return { ok: false, status: 403, detail: "This persona cannot open this project" };
    }
    if (persona === "SYSTEM_ADMIN") return decision;
    const activity = await projectActivity(projectId);
    if (activity !== "active") {
      log("warn", "forecaster_access_denied", { operation: "authorizeProject", userId, projectId, status: 403 });
      return { ok: false, status: 403, detail: "This project is not available" };
    }
    if (persona === "MANAGEMENT") {
      if (action === "edit") {
        log("warn", "forecaster_access_denied", { operation: "authorizeProject", userId, projectId, status: 403 });
        return { ok: false, status: 403, detail: "Management cannot edit a project" };
      }
      return decision;
    }
    const ownership = await prisma.projectOwnership.findUnique({ where: { projectId } });
    if (!ownership || ownership.ownerUserId !== userId) {
      log("warn", "forecaster_access_denied", { operation: "authorizeProject", userId, projectId, status: 403 });
      return { ok: false, status: 403, detail: "This project is not owned by this Project Manager" };
    }
    log("info", "forecaster_access_decision", {
      operation: "authorizeProject",
      userId,
      projectId,
      durationMs: Date.now() - started,
    });
    return decision;
  } catch (err) {
    unavailable("authorizeProject", err);
  }
}

export async function landingPath(userId: string, requestedInternalPath?: string | null): Promise<string> {
  try {
    const decision = await getAccessContext(userId);
    if (!decision.ok) throw new AccessUnavailableError();
    return chooseLandingPath(decision.context.persona, requestedInternalPath);
  } catch (err) {
    unavailable("landingPath", err);
  }
}

export async function listOwnedProjectIds(actorUserId: string, userId: string): Promise<string[]> {
  try {
    const decision = await getAccessContext(actorUserId);
    if (!decision.ok) throw new AccessUnavailableError();
    const persona = decision.context.persona;
    if (persona !== "SYSTEM_ADMIN" && actorUserId !== userId) {
      throw new AccessConflictError("This user cannot read another user's owned projects");
    }
    const rows = await prisma.projectOwnership.findMany({
      where: { ownerUserId: userId },
      orderBy: { projectId: "asc" },
    });
    return rows.map((row) => row.projectId);
  } catch (err) {
    if (err instanceof AccessConflictError) throw err;
    unavailable("listOwnedProjectIds", err);
  }
}

function jsonValue(value: unknown): Prisma.InputJsonValue | typeof Prisma.JsonNull {
  if (value === undefined || value === null) return Prisma.JsonNull;
  return value as Prisma.InputJsonValue;
}

export async function appendAudit(
  tx: PrismaTransaction,
  entry: {
    actorUserId: string;
    action: AuditAction;
    projectId?: string | null;
    month?: string | null;
    line?: string | null;
    before?: unknown;
    after?: unknown;
  },
): Promise<void> {
  if (containsPersonalData(entry.before) || containsPersonalData(entry.after)) {
    throw new AccessInputError("Audit values must not contain personal data");
  }
  if (entry.line && (containsPersonalData(entry.line) || /\s/.test(entry.line))) {
    throw new AccessInputError("Audit line must be a stable row identifier");
  }
  await tx.auditEntry.create({
    data: {
      actorUserId: entry.actorUserId,
      action: entry.action,
      projectId: entry.projectId ?? null,
      month: entry.month ?? null,
      line: entry.line ?? null,
      before: jsonValue(entry.before),
      after: jsonValue(entry.after),
    },
  });
}

async function lockUser(tx: PrismaTransaction, userId: string) {
  await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
}

export async function createOwnership(
  tx: PrismaTransaction,
  projectId: string,
  ownerUserId: string,
  actorUserId: string,
): Promise<void> {
  await lockUser(tx, ownerUserId);
  const existing = await tx.projectOwnership.findUnique({ where: { projectId } });
  if (existing) return;
  const owner = await tx.user.findUnique({
    where: { id: ownerUserId },
    include: { forecasterPersona: true },
  });
  if (!owner || owner.role === "pilot_admin" || owner.forecasterPersona?.persona !== "PROJECT_MANAGER") {
    throw new AccessConflictError("The owner must be a Project Manager");
  }
  await tx.projectOwnership.create({ data: { projectId, ownerUserId } });
  await appendAudit(tx, {
    actorUserId,
    action: "OWNERSHIP_REASSIGN",
    projectId,
    before: null,
    after: { ownerUserId },
  });
}

export async function changePersona(
  actorUserId: string,
  userId: string,
  persona: "NONE" | "PROJECT_MANAGER" | "MANAGEMENT",
) {
  return prisma.$transaction(async (tx) => {
    await lockUser(tx, userId);
    const target = await tx.user.findUnique({
      where: { id: userId },
      include: { forecasterPersona: true, ownedProjects: true },
    });
    if (!target) throw new AccessNotFoundError("User not found");
    if (target.role === "pilot_admin") {
      throw new AccessConflictError("Persona management cannot change a System Admin");
    }
    const previous = personaOf(target.role, target.forecasterPersona?.persona);
    if (previous === "PROJECT_MANAGER" && persona !== "PROJECT_MANAGER" && target.ownedProjects.length > 0) {
      throw new AccessConflictError("The projects must be reassigned first");
    }
    if (persona === "NONE") {
      if (target.forecasterPersona) {
        await tx.forecasterPersona.delete({ where: { userId } });
      }
    } else {
      await tx.forecasterPersona.upsert({
        where: { userId },
        create: { userId, persona },
        update: { persona },
      });
    }
    await appendAudit(tx, {
      actorUserId,
      action: "PERSONA_CHANGE",
      before: { persona: previous },
      after: { persona },
    });
  });
}

export async function reassignOwnership(actorUserId: string, projectId: string, ownerUserId: string) {
  return prisma.$transaction(async (tx) => {
    const locked = [actorUserId, ownerUserId].sort();
    for (const id of locked) await lockUser(tx, id);
    await tx.$queryRaw`SELECT project_id FROM project_ownerships WHERE project_id = ${projectId} FOR UPDATE`;
    const ownership = await tx.projectOwnership.findUnique({ where: { projectId } });
    if (!ownership) throw new AccessNotFoundError("Project not found");
    if (ownership.ownerUserId !== ownerUserId) {
      await lockUser(tx, ownership.ownerUserId);
    }
    const owner = await tx.user.findUnique({
      where: { id: ownerUserId },
      include: { forecasterPersona: true },
    });
    if (
      !owner ||
      owner.role === "pilot_admin" ||
      owner.forecasterPersona?.persona !== "PROJECT_MANAGER" ||
      ownership.ownerUserId === ownerUserId
    ) {
      throw new AccessConflictError("The new owner must be another Project Manager");
    }
    await tx.projectOwnership.update({
      where: { projectId },
      data: { ownerUserId },
    });
    await appendAudit(tx, {
      actorUserId,
      action: "OWNERSHIP_REASSIGN",
      projectId,
      before: { ownerUserId: ownership.ownerUserId },
      after: { ownerUserId },
    });
    return { projectId, ownerUserId };
  });
}

export async function listAdminUsers() {
  const users = await prisma.user.findMany({
    include: { forecasterPersona: true, ownedProjects: true },
    orderBy: { email: "asc" },
  });
  const projectManagers = users.filter(
    (user) => user.role !== "pilot_admin" && user.forecasterPersona?.persona === "PROJECT_MANAGER",
  );
  const names = new Map<string, string>();
  const provider = contributions().ownedProjects;
  if (provider) {
    for (const user of users) {
      const owned = await provider(user.id);
      for (const project of owned) names.set(project.id, project.name);
    }
  }
  return users.map((user) => {
    const persona = personaOf(user.role, user.forecasterPersona?.persona);
    return {
      id: user.id,
      email: user.email,
      displayName: displayNameOf(user.email, user.forecasterPersona?.displayName),
      role: user.role as ExistingRole,
      persona,
      personaFixed: user.role === "pilot_admin",
      ownedProjects: user.ownedProjects.map((owned) => ({
        id: owned.projectId,
        name: names.get(owned.projectId) ?? owned.projectId,
      })),
      canReassign: projectManagers.some((manager) => manager.id !== user.id),
    };
  });
}
