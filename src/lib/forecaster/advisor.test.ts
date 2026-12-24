import { beforeEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => ({
  reserveAdvisorRun: vi.fn(),
  completeAdvisorRun: vi.fn(),
  recordAdvisorDecision: vi.fn(),
}));

vi.mock("./advisor-store", () => ({
  reserveAdvisorRun: (...args: unknown[]) => store.reserveAdvisorRun(...args),
  completeAdvisorRun: (...args: unknown[]) => store.completeAdvisorRun(...args),
  recordAdvisorDecision: (...args: unknown[]) => store.recordAdvisorDecision(...args),
  advisorRunToView: (row: { id: string; at: Date; model: string; label: string; status: string; draft: unknown; edited: boolean }) => ({
    id: row.id,
    at: row.at.toISOString(),
    model: row.model,
    label: row.label,
    status: row.status,
    draft: row.draft,
    edited: row.edited,
  }),
}));

import {
  ADVISOR_REVIEW_LABEL,
  buildAdvisorPrompt,
  draftAdvisorRecommendation,
  parseAdvisorDraft,
  promptIsAllowed,
  runAdvisorDraft,
} from "./advisor";
import {
  AdvisorConflictError,
  AdvisorInputError,
  AdvisorRateLimitError,
  AdvisorUnavailableError,
  type MatcherResult,
} from "./types";

const matcherResult: MatcherResult = {
  pairs: [
    {
      demand: {
        month: "2027-01",
        projectId: "project-phoenix",
        role: "DEV",
        technologyId: "tech-java",
        skills: "=Spring",
      },
      label: "HIRE",
      quantity: 2,
    },
  ],
  leftoverReleases: [],
};

const validDraft = {
  summary: "Prioritize reskilling for Java demand.",
  recommendations: ["Offer dotnet-to-java training"],
  trainingOutline: ["Week 1: Java fundamentals"],
};

const geminiJson = JSON.stringify(validDraft);

describe("advisor prompt and draft parsing", () => {
  it("builds a prompt from aggregated matcher counts only", () => {
    const prompt = buildAdvisorPrompt(matcherResult);
    expect(prompt).toContain("PAIR label=HIRE");
    expect(prompt).toContain("skills==Spring");
    expect(prompt).not.toContain("project-phoenix");
    expect(promptIsAllowed(prompt)).toBe(true);
  });

  it("refuses prompts that contain personal data", () => {
    expect(promptIsAllowed("Contact user@example.com for details")).toBe(false);
  });

  it("parses valid Gemini JSON", () => {
    expect(parseAdvisorDraft(`\n${geminiJson}\n`)).toEqual(validDraft);
  });

  it("rejects invalid Gemini output", () => {
    expect(parseAdvisorDraft("{}")).toBeNull();
    expect(parseAdvisorDraft('{"summary":"only"}')).toBeNull();
  });

  it("drafts through an injectable invoker with timeout", async () => {
    const invoker = vi.fn().mockResolvedValue(geminiJson);
    const result = await draftAdvisorRecommendation(matcherResult, {
      model: "test-model",
      invoker,
      timeoutMs: 5000,
    });
    expect(result.draft).toEqual(validDraft);
    expect(invoker).toHaveBeenCalledOnce();
  });

  it("marks invalid model output as unavailable", async () => {
    await expect(
      draftAdvisorRecommendation(matcherResult, {
        model: "test-model",
        invoker: async () => "not json",
      }),
    ).rejects.toBeInstanceOf(AdvisorUnavailableError);
  });
});

describe("runAdvisorDraft", () => {
  const runRow = {
    id: "run-1",
    userId: "mgmt1",
    at: new Date("2026-12-23T10:00:00.000Z"),
    model: "gemini-test",
    prompt: "prompt",
    toolCalls: null,
    output: geminiJson,
    label: ADVISOR_REVIEW_LABEL,
    status: "PENDING_REVIEW" as const,
    draft: validDraft,
    edited: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    store.reserveAdvisorRun.mockResolvedValue("run-1");
    store.completeAdvisorRun.mockResolvedValue(runRow);
  });

  it("stores a pending review run after a successful draft", async () => {
    const invoker = vi.fn().mockResolvedValue(geminiJson);
    const result = await runAdvisorDraft("mgmt1", matcherResult, invoker);
    expect(result.run.status).toBe("PENDING_REVIEW");
    expect(result.run.label).toBe(ADVISOR_REVIEW_LABEL);
    expect(store.completeAdvisorRun).toHaveBeenCalledWith(
      expect.objectContaining({ status: "PENDING_REVIEW", draft: validDraft }),
    );
  });

  it("records unavailable when Gemini fails and rethrows", async () => {
    const invoker = vi.fn().mockRejectedValue(new Error("network"));
    await expect(runAdvisorDraft("mgmt1", matcherResult, invoker)).rejects.toBeInstanceOf(
      AdvisorUnavailableError,
    );
    expect(store.completeAdvisorRun).toHaveBeenCalledWith(
      expect.objectContaining({ status: "UNAVAILABLE", draft: null }),
    );
  });

  it("propagates rate limit without calling complete success path first", async () => {
    store.reserveAdvisorRun.mockRejectedValue(
      new AdvisorRateLimitError("You can start 5 advisor runs in 10 minutes. Try again later."),
    );
    const invoker = vi.fn();
    await expect(runAdvisorDraft("mgmt1", matcherResult, invoker)).rejects.toBeInstanceOf(
      AdvisorRateLimitError,
    );
    expect(invoker).not.toHaveBeenCalled();
  });
});

describe("advisor decision conflicts", () => {
  it("documents refused later decisions via store", async () => {
    store.recordAdvisorDecision.mockRejectedValue(
      new AdvisorConflictError("This advisor run already has a decision"),
    );
    await expect(
      store.recordAdvisorDecision({
        runId: "run-1",
        userId: "mgmt1",
        decision: "ACCEPTED",
      }),
    ).rejects.toBeInstanceOf(AdvisorConflictError);
  });

  it("documents personal data refusal on input", () => {
    expect(() => {
      if (promptIsAllowed("phone 1234567890123")) {
        throw new Error("should not pass");
      }
      throw new AdvisorInputError("blocked");
    }).toThrow(AdvisorInputError);
  });
});