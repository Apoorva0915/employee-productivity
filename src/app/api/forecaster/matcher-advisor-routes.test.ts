import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireSessionMock, access, matcherModule, advisorModule } = vi.hoisted(() => ({
  requireSessionMock: vi.fn(),
  access: { authorizePage: vi.fn() },
  matcherModule: { loadMatcherResult: vi.fn() },
  advisorModule: { runAdvisorDraft: vi.fn() },
}));

vi.mock("@/lib/api/auth", () => ({
  requireSession: (...args: unknown[]) => requireSessionMock(...args),
}));
vi.mock("@/lib/logger", () => ({ log: vi.fn() }));
vi.mock("@/lib/forecaster/access", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/forecaster/access")>();
  return {
    ...actual,
    authorizePage: (...args: unknown[]) => access.authorizePage(...args),
  };
});
vi.mock("@/lib/forecaster/register-contributions", () => ({
  registerContributions: () => undefined,
}));
vi.mock("@/lib/forecaster/matcher", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/forecaster/matcher")>();
  return {
    ...actual,
    loadMatcherResult: (...args: unknown[]) => matcherModule.loadMatcherResult(...args),
  };
});
vi.mock("@/lib/forecaster/advisor", () => ({
  runAdvisorDraft: (...args: unknown[]) => advisorModule.runAdvisorDraft(...args),
}));

const store = vi.hoisted(() => ({
  recordAdvisorDecision: vi.fn(),
  advisorRunToView: vi.fn(),
}));

vi.mock("@/lib/forecaster/advisor-store", () => ({
  recordAdvisorDecision: (...args: unknown[]) => store.recordAdvisorDecision(...args),
  advisorRunToView: (...args: unknown[]) => store.advisorRunToView(...args),
}));

import { GET as getMatcher } from "./matcher/route";
import { POST as postAdvisorRun } from "./advisor/runs/route";
import { POST as postDecision } from "./advisor/runs/[runId]/decision/route";
import {
  AccessUnavailableError,
  AdvisorConflictError,
  AdvisorInputError,
  AdvisorRateLimitError,
  AdvisorUnavailableError,
  CatalogUnavailableError,
  ForecastUnavailableError,
} from "@/lib/forecaster/types";

const managementContext = {
  user: { id: "mgmt1", email: "mgmt@example.com", displayName: "Mgmt", role: "employee" },
  persona: "MANAGEMENT" as const,
  homePath: "/advisor",
  links: [],
  forecastWindow: { timeZone: "Asia/Kolkata" as const, months: ["2027-01", "2027-02", "2027-03"] as [string, string, string] },
};

const matcherBody = {
  pairs: [
    {
      demand: {
        month: "2027-01",
        projectId: "project-phoenix",
        role: "DEV" as const,
        technologyId: "tech-java",
        skills: "",
      },
      label: "HIRE" as const,
      quantity: 1,
    },
  ],
  leftoverReleases: [],
};

const advisorRun = {
  id: "run-1",
  at: "2026-12-23T10:00:00.000Z",
  model: "gemini-test",
  label: "AI-generated · review before use",
  status: "PENDING_REVIEW" as const,
  draft: {
    summary: "Summary",
    recommendations: ["Rec"],
    trainingOutline: ["Train"],
  },
  edited: false,
};

describe("matcher and advisor API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireSessionMock.mockResolvedValue({
      user: { userId: "mgmt1", email: "mgmt@example.com", role: "employee" },
    });
    access.authorizePage.mockResolvedValue({ ok: true, context: managementContext });
    matcherModule.loadMatcherResult.mockResolvedValue(matcherBody);
    advisorModule.runAdvisorDraft.mockResolvedValue({ runId: "run-1", run: advisorRun });
    store.recordAdvisorDecision.mockResolvedValue({
      id: "run-1",
      at: new Date("2026-12-23T10:00:00.000Z"),
      model: "gemini-test",
      label: advisorRun.label,
      status: "ACCEPTED",
      draft: advisorRun.draft,
      edited: false,
      toolCalls: null,
      output: "{}",
      prompt: "prompt",
      userId: "mgmt1",
    });
    store.advisorRunToView.mockReturnValue({ ...advisorRun, status: "ACCEPTED" });
  });

  it("returns 401 without a session", async () => {
    requireSessionMock.mockResolvedValue({ response: new Response(null, { status: 401 }) });
    expect((await getMatcher()).status).toBe(401);
    expect((await postAdvisorRun()).status).toBe(401);
    expect(
      (await postDecision(new NextRequest("http://localhost", { method: "POST", body: "{}" }), {
        params: Promise.resolve({ runId: "run-1" }),
      })).status,
    ).toBe(401);
  });

  it("returns 403 for a Project Manager", async () => {
    access.authorizePage.mockResolvedValue({ ok: false, status: 403, detail: "denied" });
    expect((await getMatcher()).status).toBe(403);
    expect((await postAdvisorRun()).status).toBe(403);
  });

  it("returns matcher data for Management", async () => {
    const res = await getMatcher();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual(matcherBody);
  });

  it("returns matcher data for System Admin", async () => {
    access.authorizePage.mockResolvedValue({
      ok: true,
      context: { ...managementContext, persona: "SYSTEM_ADMIN", homePath: "/users" },
    });
    expect((await getMatcher()).status).toBe(200);
  });

  it("returns 503 when the catalog or forecast store fails", async () => {
    matcherModule.loadMatcherResult.mockRejectedValueOnce(new CatalogUnavailableError());
    expect((await getMatcher()).status).toBe(503);
    matcherModule.loadMatcherResult.mockRejectedValueOnce(new ForecastUnavailableError());
    expect((await getMatcher()).status).toBe(503);
  });

  it("returns 503 when the access store is unavailable", async () => {
    access.authorizePage.mockRejectedValue(new AccessUnavailableError());
    expect((await getMatcher()).status).toBe(503);
  });

  it("returns a successful advisor draft with mocked Gemini path", async () => {
    const res = await postAdvisorRun();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual(advisorRun);
    expect(advisorModule.runAdvisorDraft).toHaveBeenCalled();
  });

  it("returns 429 on the sixth advisor run", async () => {
    advisorModule.runAdvisorDraft.mockRejectedValue(
      new AdvisorRateLimitError("You can start 5 advisor runs in 10 minutes. Try again later."),
    );
    const res = await postAdvisorRun();
    expect(res.status).toBe(429);
  });

  it("returns 503 when Gemini fails", async () => {
    advisorModule.runAdvisorDraft.mockRejectedValue(new AdvisorUnavailableError());
    expect((await postAdvisorRun()).status).toBe(503);
  });

  it("returns 400 when edited draft contains personal data", async () => {
    store.recordAdvisorDecision.mockRejectedValue(new AdvisorInputError("Edited draft contains personal data"));
    const res = await postDecision(
      new NextRequest("http://localhost", {
        method: "POST",
        body: JSON.stringify({
          decision: "ACCEPTED_WITH_EDITS",
          editedDraft: {
            summary: "call user@example.com",
            recommendations: ["a"],
            trainingOutline: ["b"],
          },
        }),
      }),
      { params: Promise.resolve({ runId: "run-1" }) },
    );
    expect(res.status).toBe(400);
  });

  it("returns 409 on a later decision", async () => {
    store.recordAdvisorDecision.mockRejectedValue(
      new AdvisorConflictError("This advisor run already has a decision"),
    );
    const res = await postDecision(
      new NextRequest("http://localhost", {
        method: "POST",
        body: JSON.stringify({ decision: "REJECTED" }),
      }),
      { params: Promise.resolve({ runId: "run-1" }) },
    );
    expect(res.status).toBe(409);
  });
});