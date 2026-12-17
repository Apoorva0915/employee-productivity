import { existsSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireSessionMock, authorizeForSubjectMock, getInAppMock } = vi.hoisted(() => ({
  requireSessionMock: vi.fn(),
  authorizeForSubjectMock: vi.fn(),
  getInAppMock: vi.fn(),
}));

vi.mock("@/lib/api/auth", () => ({
  requireSession: (...args: unknown[]) => requireSessionMock(...args),
}));

vi.mock("@/lib/tasks/gate", () => ({
  authorizeForSubject: (...args: unknown[]) => authorizeForSubjectMock(...args),
}));

vi.mock("@/lib/reminders/service", () => ({
  getInAppReminders: (...args: unknown[]) => getInAppMock(...args),
}));

import { GET } from "@/app/api/reminders/route";

const sessionUser = { userId: "u1", email: "a@example.com", role: "employee" as const };

describe("GET /api/reminders (C3)", () => {
  it("legacy POST /api/reminders/digest route is removed", () => {
    const digestRoute = join(
      process.cwd(),
      "src/app/api/reminders/digest/route.ts",
    );
    expect(existsSync(digestRoute)).toBe(false);
  });
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when session is missing", async () => {
    requireSessionMock.mockResolvedValue({
      response: new Response(null, { status: 401 }),
    });
    const res = await GET(new NextRequest("http://localhost/api/reminders"));
    expect(res.status).toBe(401);
  });

  it("returns 403 when authorize denies subject", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeForSubjectMock.mockResolvedValue(
      new Response(JSON.stringify({ title: "Forbidden" }), { status: 403 }),
    );
    const res = await GET(
      new NextRequest("http://localhost/api/reminders?subjectUserId=u2"),
    );
    expect(res.status).toBe(403);
    expect(getInAppMock).not.toHaveBeenCalled();
  });

  it("returns items for authorized self", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeForSubjectMock.mockResolvedValue(null);
    getInAppMock.mockResolvedValue([{ taskId: "t1", title: "A", overdue: false }]);
    const res = await GET(new NextRequest("http://localhost/api/reminders"));
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({
      items: [{ taskId: "t1", title: "A", overdue: false }],
    });
  });

  it("returns empty items when projection is empty", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeForSubjectMock.mockResolvedValue(null);
    getInAppMock.mockResolvedValue([]);
    const res = await GET(new NextRequest("http://localhost/api/reminders"));
    await expect(res.json()).resolves.toEqual({ items: [] });
  });
});