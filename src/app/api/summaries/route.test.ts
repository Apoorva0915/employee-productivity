import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const {
  requireSessionMock,
  authorizeForSubjectMock,
  buildDailyMock,
  buildWeeklyMock,
} = vi.hoisted(() => ({
  requireSessionMock: vi.fn(),
  authorizeForSubjectMock: vi.fn(),
  buildDailyMock: vi.fn(),
  buildWeeklyMock: vi.fn(),
}));

vi.mock("@/lib/api/auth", () => ({
  requireSession: (...args: unknown[]) => requireSessionMock(...args),
}));

vi.mock("@/lib/tasks/gate", () => ({
  authorizeForSubject: (...args: unknown[]) => authorizeForSubjectMock(...args),
}));

vi.mock("@/lib/summaries/service", () => ({
  buildDailySummary: (...args: unknown[]) => buildDailyMock(...args),
  buildWeeklySummary: (...args: unknown[]) => buildWeeklyMock(...args),
}));

import { GET as GET_DAILY } from "@/app/api/summaries/daily/route";
import { GET as GET_WEEKLY } from "@/app/api/summaries/weekly/route";

const sessionUser = { userId: "u1", email: "a@example.com", role: "employee" as const };

const sampleSummary = {
  period: "daily" as const,
  start: "2026-03-15T00:00:00.000Z",
  end: "2026-03-15T23:59:59.999Z",
  completedCount: 1,
  pendingCount: 0,
  overdueCount: 0,
  completed: [{ id: "c1", title: "Done", completedAt: null }],
  pending: [],
  narrative: "Good day",
  bedrockError: false,
};

describe("GET /api/summaries (C4)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when session is missing", async () => {
    requireSessionMock.mockResolvedValue({
      response: new Response(null, { status: 401 }),
    });
    const res = await GET_DAILY(new NextRequest("http://localhost/api/summaries/daily"));
    expect(res.status).toBe(401);
  });

  it("returns 403 when authorize denies subject", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeForSubjectMock.mockResolvedValue(
      new Response(JSON.stringify({ title: "Forbidden" }), { status: 403 }),
    );
    const res = await GET_DAILY(
      new NextRequest("http://localhost/api/summaries/daily?subjectUserId=peer"),
    );
    expect(res.status).toBe(403);
    expect(buildDailyMock).not.toHaveBeenCalled();
  });

  it("returns 422 for empty subjectUserId", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    const res = await GET_DAILY(
      new NextRequest("http://localhost/api/summaries/daily?subjectUserId="),
    );
    expect(res.status).toBe(422);
    expect(buildDailyMock).not.toHaveBeenCalled();
  });

  it("self GET daily returns flat C4 counts", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeForSubjectMock.mockResolvedValue(null);
    buildDailyMock.mockResolvedValue(sampleSummary);
    const res = await GET_DAILY(new NextRequest("http://localhost/api/summaries/daily"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.completedCount).toBe(1);
    expect(body.pendingCount).toBe(0);
    expect(body.overdueCount).toBe(0);
    expect(body.narrative).toBe("Good day");
    expect(body.bedrockError).toBe(false);
    expect(body.summary).toBeUndefined();
    expect(authorizeForSubjectMock).toHaveBeenCalledWith("u1", "u1", "read");
    expect(buildDailyMock).toHaveBeenCalledWith("u1");
  });

  it("manager may read reportee via subjectUserId", async () => {
    requireSessionMock.mockResolvedValue({
      user: { ...sessionUser, userId: "mgr", role: "manager" },
    });
    authorizeForSubjectMock.mockResolvedValue(null);
    buildDailyMock.mockResolvedValue({
      ...sampleSummary,
      completedCount: 0,
      narrative: null,
    });
    const res = await GET_DAILY(
      new NextRequest("http://localhost/api/summaries/daily?subjectUserId=e1"),
    );
    expect(res.status).toBe(200);
    expect(authorizeForSubjectMock).toHaveBeenCalledWith("mgr", "e1", "read");
    expect(buildDailyMock).toHaveBeenCalledWith("e1");
  });

  it("ignores legacy open userId as subject override", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeForSubjectMock.mockResolvedValue(null);
    buildDailyMock.mockResolvedValue(sampleSummary);
    const res = await GET_DAILY(
      new NextRequest("http://localhost/api/summaries/daily?userId=attacker"),
    );
    expect(res.status).toBe(200);
    expect(authorizeForSubjectMock).toHaveBeenCalledWith("u1", "u1", "read");
    expect(buildDailyMock).toHaveBeenCalledWith("u1");
  });

  it("weekly GET uses weekly builder", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeForSubjectMock.mockResolvedValue(null);
    buildWeeklyMock.mockResolvedValue({
      ...sampleSummary,
      period: "weekly",
      completedCount: 2,
    });
    const res = await GET_WEEKLY(new NextRequest("http://localhost/api/summaries/weekly"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.completedCount).toBe(2);
    expect(buildWeeklyMock).toHaveBeenCalledWith("u1");
  });

  it("Bedrock degrade response still returns counts", async () => {
    requireSessionMock.mockResolvedValue({ user: sessionUser });
    authorizeForSubjectMock.mockResolvedValue(null);
    buildDailyMock.mockResolvedValue({
      ...sampleSummary,
      narrative: null,
      bedrockError: true,
      pendingCount: 3,
    });
    const res = await GET_DAILY(new NextRequest("http://localhost/api/summaries/daily"));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.pendingCount).toBe(3);
    expect(body.bedrockError).toBe(true);
    expect(body.narrative).toBeNull();
  });
});
