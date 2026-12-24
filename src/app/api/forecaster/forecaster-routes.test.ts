import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireSessionMock, access, db } = vi.hoisted(() => ({
  requireSessionMock: vi.fn(),
  access: {
    getAccessContext: vi.fn(),
    authorizePage: vi.fn(),
    listAdminUsers: vi.fn(),
    changePersona: vi.fn(),
    reassignOwnership: vi.fn(),
  },
  db: {
    auditEntry: { findMany: vi.fn() },
    aiLogEntry: { findMany: vi.fn() },
  },
}));

vi.mock("@/lib/api/auth", () => ({
  requireSession: (...args: unknown[]) => requireSessionMock(...args),
}));
vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/logger", () => ({ log: vi.fn() }));
vi.mock("@/lib/forecaster/access", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/forecaster/access")>();
  return {
    ...actual,
    getAccessContext: (...args: unknown[]) => access.getAccessContext(...args),
    authorizePage: (...args: unknown[]) => access.authorizePage(...args),
    listAdminUsers: (...args: unknown[]) => access.listAdminUsers(...args),
    changePersona: (...args: unknown[]) => access.changePersona(...args),
    reassignOwnership: (...args: unknown[]) => access.reassignOwnership(...args),
  };
});

import { GET as accessGet } from "./access/route";
import { GET as usersGet } from "./users/route";
import { PUT as personaPut } from "./users/[userId]/persona/route";
import { PUT as ownershipPut } from "./projects/[projectId]/ownership/route";
import { GET as auditGet } from "./audit/route";
import { GET as aiGet } from "./ai-log/route";
import { AccessConflictError, AccessNotFoundError, AccessUnavailableError } from "@/lib/forecaster/types";
import { resetContributionsForTests } from "@/lib/forecaster/registry";

const context = {
  user: { id: "admin", email: "admin@example.com", displayName: "Admin", role: "pilot_admin" },
  persona: "SYSTEM_ADMIN",
  homePath: "/users",
  links: [],
  forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
};

function req(url: string, init?: { method?: string; body?: string }) {
  return new NextRequest(url, init);
}

describe("forecaster API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetContributionsForTests();
    requireSessionMock.mockResolvedValue({ user: { userId: "admin", email: "admin@example.com", role: "pilot_admin" } });
    access.getAccessContext.mockResolvedValue({ ok: true, context });
    access.authorizePage.mockResolvedValue({ ok: true, context });
    db.aiLogEntry.findMany.mockResolvedValue([]);
  });

  it("returns 401 when the session is missing", async () => {
    requireSessionMock.mockResolvedValue({ response: new Response(null, { status: 401 }) });
    expect((await accessGet()).status).toBe(401);
    expect((await usersGet()).status).toBe(401);
    expect((await auditGet(req("http://localhost/api/forecaster/audit"))).status).toBe(401);
    expect((await aiGet(req("http://localhost/api/forecaster/ai-log"))).status).toBe(401);
  });

  it("returns the signed-in access context", async () => {
    const res = await accessGet();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toMatchObject({ persona: "SYSTEM_ADMIN" });
  });

  it("returns 403 when the persona cannot open users", async () => {
    access.authorizePage.mockResolvedValue({ ok: false, status: 403, detail: "This persona cannot open this page" });
    expect((await usersGet()).status).toBe(403);
    expect(
      (
        await personaPut(req("http://localhost/api/forecaster/users/u1/persona", { method: "PUT", body: "{}" }), {
          params: Promise.resolve({ userId: "u1" }),
        })
      ).status,
    ).toBe(403);
  });

  it("returns 503 when access is unavailable", async () => {
    access.getAccessContext.mockRejectedValue(new AccessUnavailableError());
    expect((await accessGet()).status).toBe(503);
  });

  it("lists users and refuses invalid persona input", async () => {
    access.listAdminUsers.mockResolvedValue([{ id: "u1" }]);
    const listed = await usersGet();
    expect(listed.status).toBe(200);
    await expect(listed.json()).resolves.toEqual({ users: [{ id: "u1" }] });

    const invalid = await personaPut(
      req("http://localhost/api/forecaster/users/u1/persona", { method: "PUT", body: JSON.stringify({ persona: "SYSTEM_ADMIN" }) }),
      { params: Promise.resolve({ userId: "u1" }) },
    );
    expect(invalid.status).toBe(400);
  });

  it("maps persona conflicts and missing users", async () => {
    access.changePersona.mockRejectedValue(new AccessConflictError("The projects must be reassigned first"));
    const conflict = await personaPut(
      req("http://localhost/api/forecaster/users/u1/persona", {
        method: "PUT",
        body: JSON.stringify({ persona: "NONE" }),
      }),
      { params: Promise.resolve({ userId: "u1" }) },
    );
    expect(conflict.status).toBe(409);

    access.changePersona.mockRejectedValue(new AccessNotFoundError("User not found"));
    const missing = await personaPut(
      req("http://localhost/api/forecaster/users/u1/persona", {
        method: "PUT",
        body: JSON.stringify({ persona: "MANAGEMENT" }),
      }),
      { params: Promise.resolve({ userId: "u1" }) },
    );
    expect(missing.status).toBe(404);
  });

  it("reassigns ownership and refuses an invalid owner", async () => {
    access.reassignOwnership.mockResolvedValue({ projectId: "p1", ownerUserId: "u2" });
    const ok = await ownershipPut(
      req("http://localhost/api/forecaster/projects/p1/ownership", {
        method: "PUT",
        body: JSON.stringify({ ownerUserId: "u2" }),
      }),
      { params: Promise.resolve({ projectId: "p1" }) },
    );
    expect(ok.status).toBe(200);

    const invalid = await ownershipPut(
      req("http://localhost/api/forecaster/projects/p1/ownership", { method: "PUT", body: JSON.stringify({}) }),
      { params: Promise.resolve({ projectId: "p1" }) },
    );
    expect(invalid.status).toBe(400);
  });

  it("returns a paged audit trail and refuses an oversized page", async () => {
    db.auditEntry.findMany.mockResolvedValue([
      {
        id: "a1",
        at: new Date("2026-12-22T10:00:00Z"),
        actorUserId: "u1",
        action: "SUBMIT",
        projectId: "p1",
        month: "2027-01",
        line: null,
        before: null,
        after: { status: "FINAL" },
      },
    ]);
    const res = await auditGet(req("http://localhost/api/forecaster/audit?page=1&pageSize=50"));
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toMatchObject({ page: 1, pageSize: 50, hasMore: false });

    const bad = await auditGet(req("http://localhost/api/forecaster/audit?pageSize=51"));
    expect(bad.status).toBe(400);
  });

  it("returns an empty AI log when the provider has no entries", async () => {
    const res = await aiGet(req("http://localhost/api/forecaster/ai-log"));
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ entries: [], page: 1, pageSize: 50, hasMore: false });
  });
});
