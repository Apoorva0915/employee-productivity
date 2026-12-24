import { beforeEach, describe, expect, it, vi } from "vitest";

const { db } = vi.hoisted(() => {
  const db: Record<string, any> = {
    user: { findUnique: vi.fn(), findMany: vi.fn() },
    projectOwnership: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn() },
    forecasterPersona: { delete: vi.fn(), upsert: vi.fn() },
    auditEntry: { create: vi.fn(), findMany: vi.fn() },
    $queryRaw: vi.fn(),
    $transaction: vi.fn(),
  };
  db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db));
  return { db };
});

vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/logger", () => ({ log: vi.fn() }));

import {
  appendAudit,
  authorizePage,
  authorizeProject,
  changePersona,
  createOwnership,
  getAccessContext,
  landingPath,
  listOwnedProjectIds,
  reassignOwnership,
} from "./access";
import { registerProjectActivityProvider, resetContributionsForTests } from "./registry";
import { AccessConflictError, AccessInputError, AccessUnavailableError } from "./types";

function user(overrides: Record<string, unknown> = {}) {
  return {
    id: "u1",
    email: "pallav@example.com",
    role: "employee",
    forecasterPersona: { persona: "PROJECT_MANAGER", displayName: "Pallav Jain" },
    ownedProjects: [],
    ...overrides,
  };
}

describe("forecaster access", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetContributionsForTests();
    db.$transaction.mockImplementation(async (fn: (tx: typeof db) => unknown) => fn(db));
    db.$queryRaw.mockResolvedValue([]);
    db.auditEntry.create.mockResolvedValue({});
  });

  it("reads the stored persona and falls back to the email local part", async () => {
    db.user.findUnique.mockResolvedValue(user({ forecasterPersona: { persona: "MANAGEMENT", displayName: null } }));
    const decision = await getAccessContext("u1");
    expect(decision.ok).toBe(true);
    if (decision.ok) {
      expect(decision.context.persona).toBe("MANAGEMENT");
      expect(decision.context.user.displayName).toBe("pallav");
      expect(decision.context.homePath).toBe("/report");
    }
  });

  it("treats pilot_admin as System Admin and a user without a persona as none", async () => {
    db.user.findUnique.mockResolvedValue(user({ role: "pilot_admin", forecasterPersona: null }));
    const admin = await getAccessContext("u1");
    expect(admin.ok && admin.context.persona).toBe("SYSTEM_ADMIN");

    db.user.findUnique.mockResolvedValue(user({ forecasterPersona: null }));
    const none = await getAccessContext("u1");
    expect(none.ok && none.context.persona).toBe("NONE");
    expect(none.ok && none.context.homePath).toBe("/tasks");
  });

  it("refuses a page the persona cannot open", async () => {
    db.user.findUnique.mockResolvedValue(user());
    const denied = await authorizePage("u1", "users");
    expect(denied).toMatchObject({ ok: false, status: 403 });
    const allowed = await authorizePage("u1", "projects");
    expect(allowed.ok).toBe(true);
  });

  it("fails closed when the database is unavailable", async () => {
    db.user.findUnique.mockRejectedValue(new Error("down"));
    await expect(getAccessContext("u1")).rejects.toBeInstanceOf(AccessUnavailableError);
    await expect(landingPath("u1", "/projects")).rejects.toBeInstanceOf(AccessUnavailableError);
  });

  it("lets a Project Manager open only an owned active project", async () => {
    db.user.findUnique.mockResolvedValue(user());
    registerProjectActivityProvider(async () => "active");
    db.projectOwnership.findUnique.mockResolvedValue({ projectId: "p1", ownerUserId: "u1" });
    await expect(authorizeProject("u1", "p1", "edit")).resolves.toMatchObject({ ok: true });
    db.projectOwnership.findUnique.mockResolvedValue({ projectId: "p1", ownerUserId: "other" });
    await expect(authorizeProject("u1", "p1", "view")).resolves.toMatchObject({ ok: false, status: 403 });
  });

  it("refuses Management edits and unknown project activity", async () => {
    db.user.findUnique.mockResolvedValue(user({ forecasterPersona: { persona: "MANAGEMENT", displayName: "Sahil" } }));
    await expect(authorizeProject("u1", "p1", "view")).resolves.toMatchObject({ ok: false, status: 403 });
    registerProjectActivityProvider(async () => "active");
    await expect(authorizeProject("u1", "p1", "view")).resolves.toMatchObject({ ok: true });
    await expect(authorizeProject("u1", "p1", "edit")).resolves.toMatchObject({ ok: false, status: 403 });
  });

  it("lets a System Admin open a project whose activity is unknown", async () => {
    db.user.findUnique.mockResolvedValue(user({ role: "pilot_admin", forecasterPersona: null }));
    await expect(authorizeProject("u1", "p1", "edit")).resolves.toMatchObject({ ok: true });
  });

  it("refuses listing another user's owned projects unless the actor is System Admin", async () => {
    db.user.findUnique.mockResolvedValue(user());
    await expect(listOwnedProjectIds("u1", "u2")).rejects.toBeInstanceOf(AccessConflictError);
    db.projectOwnership.findMany.mockResolvedValue([{ projectId: "p1" }]);
    await expect(listOwnedProjectIds("u1", "u1")).resolves.toEqual(["p1"]);
  });

  it("appends an audit entry and refuses personal data", async () => {
    await appendAudit(db as never, { actorUserId: "u1", action: "PERSONA_CHANGE", before: { persona: "NONE" }, after: { persona: "MANAGEMENT" } });
    expect(db.auditEntry.create).toHaveBeenCalledTimes(1);
    await expect(
      appendAudit(db as never, { actorUserId: "u1", action: "NOTE_SAVE", after: { note: "a@example.com" } }),
    ).rejects.toBeInstanceOf(AccessInputError);
  });

  it("creates the first ownership once", async () => {
    db.projectOwnership.findUnique.mockResolvedValue(null);
    db.user.findUnique.mockResolvedValue(user());
    await createOwnership(db as never, "p1", "u1", "admin");
    expect(db.projectOwnership.create).toHaveBeenCalledTimes(1);
    db.projectOwnership.findUnique.mockResolvedValue({ projectId: "p1", ownerUserId: "u1" });
    await createOwnership(db as never, "p1", "u1", "admin");
    expect(db.projectOwnership.create).toHaveBeenCalledTimes(1);
  });

  it("refuses changing a System Admin persona and clearing an owning Project Manager", async () => {
    db.user.findUnique.mockResolvedValue(user({ role: "pilot_admin", forecasterPersona: null }));
    await expect(changePersona("admin", "u1", "MANAGEMENT")).rejects.toBeInstanceOf(AccessConflictError);
    db.user.findUnique.mockResolvedValue(user({ ownedProjects: [{ projectId: "p1" }] }));
    await expect(changePersona("admin", "u1", "NONE")).rejects.toThrow(/reassigned/);
    expect(db.auditEntry.create).not.toHaveBeenCalled();
  });

  it("stores a persona change with an audit entry", async () => {
    db.user.findUnique.mockResolvedValue(user({ forecasterPersona: null }));
    await changePersona("admin", "u1", "PROJECT_MANAGER");
    expect(db.forecasterPersona.upsert).toHaveBeenCalled();
    expect(db.auditEntry.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ action: "PERSONA_CHANGE" }) }),
    );
  });

  it("refuses reassignment to a user who is not another Project Manager", async () => {
    db.projectOwnership.findUnique.mockResolvedValue({ projectId: "p1", ownerUserId: "u1" });
    db.user.findUnique.mockResolvedValue(user({ id: "u2", forecasterPersona: { persona: "MANAGEMENT" } }));
    await expect(reassignOwnership("admin", "p1", "u2")).rejects.toBeInstanceOf(AccessConflictError);
    db.user.findUnique.mockResolvedValue(user({ id: "u2" }));
    await expect(reassignOwnership("admin", "p1", "u2")).resolves.toEqual({ projectId: "p1", ownerUserId: "u2" });
  });
});
