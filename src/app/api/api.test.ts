import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const {
  requireSessionMock,
  createTaskMock,
  listTasksMock,
  getTaskByIdMock,
  updateTaskMock,
  deleteTaskMock,
  queryRawMock,
  authorizeMock,
  listRelationshipsMock,
  listReporteesMock,
} = vi.hoisted(() => ({
  requireSessionMock: vi.fn(),
  createTaskMock: vi.fn(),
  listTasksMock: vi.fn(),
  getTaskByIdMock: vi.fn(),
  updateTaskMock: vi.fn(),
  deleteTaskMock: vi.fn(),
  queryRawMock: vi.fn(),
  authorizeMock: vi.fn(),
  listRelationshipsMock: vi.fn(),
  listReporteesMock: vi.fn(),
}));

vi.mock("@/lib/api/auth", () => ({
  requireSession: (...args: unknown[]) => requireSessionMock(...args),
}));

vi.mock("@/lib/tasks/repository", () => ({
  createTask: (...args: unknown[]) => createTaskMock(...args),
  listTasksForUser: (...args: unknown[]) => listTasksMock(...args),
  getTaskById: (...args: unknown[]) => getTaskByIdMock(...args),
  updateTask: (...args: unknown[]) => updateTaskMock(...args),
  deleteTask: (...args: unknown[]) => deleteTaskMock(...args),
}));

vi.mock("@/lib/db", () => ({
  prisma: { $queryRaw: (...args: unknown[]) => queryRawMock(...args) },
}));

vi.mock("@/lib/logger", () => ({
  log: vi.fn(),
}));

vi.mock("@/lib/authorize", () => ({
  authorize: (...args: unknown[]) => authorizeMock(...args),
}));

vi.mock("@/lib/org/service", () => ({
  listRelationships: (...args: unknown[]) => listRelationshipsMock(...args),
  listReporteesForManager: (...args: unknown[]) => listReporteesMock(...args),
  assignRelationship: vi.fn(),
  removeRelationship: vi.fn(),
}));

import { GET as getTasks, POST as postTask } from "@/app/api/tasks/route";
import { DELETE as deleteTaskRoute, PATCH as patchTaskRoute } from "@/app/api/tasks/[id]/route";
import { POST as completeTaskRoute } from "@/app/api/tasks/[id]/complete/route";
import { GET as getOrgRelationships } from "@/app/api/org/relationships/route";
import { GET as getReportees } from "@/app/api/org/reportees/route";
import { GET as getHealth } from "@/app/api/health/route";
import { NextResponse } from "next/server";

const sessionUser = { userId: "u1", email: "a@example.com", role: "employee" as const };

function authorizeAllowSelfAndReadReportee() {
  authorizeMock.mockImplementation(async ({ actorUserId, targetUserId, action }) => {
    if (actorUserId === targetUserId) return { allowed: true };
    if (action === "read" && actorUserId === "m1" && targetUserId === "e1") {
      return { allowed: true };
    }
    return { allowed: false, reason: "forbidden" };
  });
}

describe("API endpoints", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 for unauthenticated task routes", async () => {
    requireSessionMock.mockResolvedValue({
      response: NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 }),
    });
    const res = await getTasks(new NextRequest("http://localhost/api/tasks"));
    expect(res.status).toBe(401);
  });

  it("creates and lists tasks when authenticated", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeAllowSelfAndReadReportee();
    const now = new Date("2026-03-15T12:00:00.000Z");
    createTaskMock.mockResolvedValue({
      id: "t1",
      title: "Hello",
      userId: "u1",
      status: "pending",
      dueDate: new Date("2026-03-14"),
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    });
    listTasksMock.mockResolvedValue([
      {
        id: "t1",
        title: "Hello",
        userId: "u1",
        status: "pending",
        dueDate: new Date("2026-03-14"),
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    const createRes = await postTask(
      new NextRequest("http://localhost/api/tasks", {
        method: "POST",
        body: JSON.stringify({ title: "Hello" }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.task.title).toBe("Hello");
    expect(created.task.overdue).toBe(true);
    expect(createTaskMock).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "u1", title: "Hello" }),
    );

    const listRes = await getTasks(new NextRequest("http://localhost/api/tasks"));
    expect(listRes.status).toBe(200);
    const listed = await listRes.json();
    expect(listed.tasks).toHaveLength(1);
    expect(listed.tasks[0].overdue).toBe(true);
  });

  it("returns empty task list with 200 when authorized", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeAllowSelfAndReadReportee();
    listTasksMock.mockResolvedValue([]);
    const res = await getTasks(new NextRequest("http://localhost/api/tasks"));
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ tasks: [] });
  });

  it("rejects blank title on create with 422", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    const res = await postTask(
      new NextRequest("http://localhost/api/tasks", {
        method: "POST",
        body: JSON.stringify({ title: "   " }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(res.status).toBe(422);
    expect(createTaskMock).not.toHaveBeenCalled();
  });

  it("ignores client userId on create and binds owner to session", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    createTaskMock.mockResolvedValue({
      id: "t1",
      title: "Mine",
      userId: "u1",
      status: "pending",
      dueDate: null,
      completedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await postTask(
      new NextRequest("http://localhost/api/tasks", {
        method: "POST",
        body: JSON.stringify({ title: "Mine", userId: "other" }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(createTaskMock).toHaveBeenCalledWith(expect.objectContaining({ userId: "u1" }));
  });

  it("GET with subjectUserId returns 403 when authorize denies (no tasks)", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeMock.mockResolvedValue({ allowed: false, reason: "forbidden" });
    const res = await getTasks(
      new NextRequest("http://localhost/api/tasks?subjectUserId=peer"),
    );
    expect(res.status).toBe(403);
    expect(listTasksMock).not.toHaveBeenCalled();
    const body = await res.json();
    expect(body.tasks).toBeUndefined();
  });

  it("manager may read reportee tasks via subjectUserId", async () => {
    requireSessionMock.mockResolvedValue({
      user: { userId: "m1", email: "m@example.com", role: "manager" },
    });
    authorizeAllowSelfAndReadReportee();
    listTasksMock.mockResolvedValue([
      {
        id: "t2",
        title: "Reportee task",
        userId: "e1",
        status: "pending",
        dueDate: null,
        completedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
    const res = await getTasks(
      new NextRequest("http://localhost/api/tasks?subjectUserId=e1"),
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.tasks).toHaveLength(1);
  });

  it("owner can patch and complete; manager mutate is denied", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeAllowSelfAndReadReportee();
    const taskRecord = {
      id: "t1",
      userId: "u1",
      title: "Old",
      status: "pending" as const,
      dueDate: null,
      completedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    getTaskByIdMock.mockResolvedValue(taskRecord);
    updateTaskMock.mockResolvedValue({ ...taskRecord, title: "New" });

    const patchRes = await patchTaskRoute(
      new NextRequest("http://localhost/api/tasks/t1", {
        method: "PATCH",
        body: JSON.stringify({ title: "New" }),
        headers: { "Content-Type": "application/json" },
      }),
      { params: Promise.resolve({ id: "t1" }) },
    );
    expect(patchRes.status).toBe(200);

    getTaskByIdMock.mockResolvedValue({ ...taskRecord, title: "New" });
    updateTaskMock.mockResolvedValue({
      ...taskRecord,
      status: "completed",
      completedAt: new Date(),
    });
    const completeRes = await completeTaskRoute(
      new NextRequest("http://localhost/api/tasks/t1/complete", { method: "POST" }),
      { params: Promise.resolve({ id: "t1" }) },
    );
    expect(completeRes.status).toBe(200);

    requireSessionMock.mockResolvedValue({
      user: { userId: "m1", email: "m@example.com", role: "manager" },
    });
    getTaskByIdMock.mockResolvedValue({ ...taskRecord, userId: "e1" });
    const denied = await patchTaskRoute(
      new NextRequest("http://localhost/api/tasks/t1", {
        method: "PATCH",
        body: JSON.stringify({ title: "Hack" }),
        headers: { "Content-Type": "application/json" },
      }),
      { params: Promise.resolve({ id: "t1" }) },
    );
    expect(denied.status).toBe(403);
  });

  it("owner delete returns 204", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeAllowSelfAndReadReportee();
    getTaskByIdMock.mockResolvedValue({
      id: "t1",
      userId: "u1",
      status: "pending",
    });
    deleteTaskMock.mockResolvedValue(true);
    const res = await deleteTaskRoute(
      new NextRequest("http://localhost/api/tasks/t1", { method: "DELETE" }),
      { params: Promise.resolve({ id: "t1" }) },
    );
    expect(res.status).toBe(204);
  });

  it("health returns 200 JSON with status and database flag", async () => {
    queryRawMock.mockResolvedValue([{ "?column?": 1 }]);
    const res = await getHealth();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ status: "ok", database: true });
  });

  it("health returns 200 degraded when database probe throws", async () => {
    queryRawMock.mockRejectedValue(new Error("connection refused"));
    const res = await getHealth();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ status: "degraded", database: false });
  });

  it("org relationships returns 403 for non-admin", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeMock.mockResolvedValue({ allowed: false, reason: "forbidden" });
    const res = await getOrgRelationships();
    expect(res.status).toBe(403);
  });

  it("org relationships lists for pilot_admin", async () => {
    requireSessionMock.mockResolvedValue({
      user: { userId: "admin", email: "a@example.com", role: "pilot_admin" },
    });
    authorizeMock.mockResolvedValue({ allowed: true });
    listRelationshipsMock.mockResolvedValue([
      {
        id: "r1",
        managerId: "m1",
        reporteeId: "e1",
        managerEmail: "mgr@example.com",
        reporteeEmail: "emp@example.com",
      },
    ]);
    const res = await getOrgRelationships();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual([
      {
        id: "r1",
        managerId: "m1",
        reporteeId: "e1",
        managerEmail: "mgr@example.com",
        reporteeEmail: "emp@example.com",
      },
    ]);
  });

  it("reportees returns empty list without full directory", async () => {
    requireSessionMock.mockResolvedValue({
      user: { userId: "m1", email: "m@example.com", role: "manager" },
    });
    listReporteesMock.mockResolvedValue([]);
    const res = await getReportees();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ reportees: [] });
  });

  it("health returns 200 degraded when database probe times out", async () => {
    vi.useFakeTimers();
    queryRawMock.mockImplementation(() => new Promise(() => {}));
    try {
      const pending = getHealth();
      await vi.advanceTimersByTimeAsync(2000);
      const res = await pending;
      expect(res.status).toBe(200);
      await expect(res.json()).resolves.toEqual({ status: "degraded", database: false });
    } finally {
      vi.useRealTimers();
    }
  });
});