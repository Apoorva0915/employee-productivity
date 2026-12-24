import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const root = path.resolve(__dirname, "../../..");
const migrationSql = readFileSync(
  path.join(root, "prisma/migrations/20261224120000_u5_matcher_advisor/migration.sql"),
  "utf8",
);
const schema = readFileSync(path.join(root, "prisma/schema.prisma"), "utf8");

const { db } = vi.hoisted(() => ({
  db: {
    $transaction: vi.fn(),
    advisorRun: {
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
    },
    advisorDecision: { create: vi.fn() },
    aiLogEntry: { create: vi.fn(), findMany: vi.fn() },
  },
}));

vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/logger", () => ({ log: vi.fn() }));

import {
  AdvisorConflictError,
  AdvisorInputError,
  AdvisorRateLimitError,
} from "./types";
import {
  completeAdvisorRun,
  listAiLogEntries,
  recordAdvisorDecision,
  reserveAdvisorRun,
} from "./advisor-store";

const draft = {
  summary: "Summary",
  recommendations: ["Rec 1"],
  trainingOutline: ["Train 1"],
};

function txClient() {
  return {
    advisorRun: db.advisorRun,
    advisorDecision: db.advisorDecision,
    aiLogEntry: db.aiLogEntry,
  };
}

describe("u5 matcher advisor data model", () => {
  it("creates advisor run, decision, and AI log tables", () => {
    expect(migrationSql).toContain('CREATE TABLE "advisor_runs"');
    expect(migrationSql).toContain('CREATE TABLE "advisor_decisions"');
    expect(migrationSql).toContain('CREATE TABLE "ai_log_entries"');
    expect(schema).toMatch(/model AdvisorRun/);
    expect(schema).toMatch(/model AdvisorDecision/);
    expect(schema).toMatch(/model AiLogEntry/);
  });

  it("indexes advisor runs by user and time", () => {
    expect(migrationSql).toContain('CREATE INDEX "advisor_runs_user_id_at_idx"');
    expect(schema).toContain("@@index([userId, at])");
  });

  it("enforces one decision per advisor run", () => {
    expect(migrationSql).toContain('CREATE UNIQUE INDEX "advisor_decisions_advisor_run_id_key"');
    expect(schema).toContain("@unique @map(\"advisor_run_id\")");
  });
});

describe("advisor store", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.$transaction.mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) => fn(txClient()));
    db.advisorRun.count.mockResolvedValue(0);
    db.advisorRun.create.mockResolvedValue({ id: "run-1" });
    db.aiLogEntry.create.mockResolvedValue({ id: "log-1" });
    db.aiLogEntry.findMany.mockResolvedValue([]);
  });

  it("stores a reserved run inside the rate-limit transaction", async () => {
    db.advisorRun.count.mockResolvedValue(4);
    const runId = await reserveAdvisorRun("mgmt1", "model", "prompt body");
    expect(runId).toBe("run-1");
    expect(db.advisorRun.count).toHaveBeenCalled();
    expect(db.advisorRun.create).toHaveBeenCalled();
  });

  it("refuses a sixth run in ten minutes", async () => {
    db.advisorRun.count.mockResolvedValue(5);
    await expect(reserveAdvisorRun("mgmt1", "model", "prompt body")).rejects.toBeInstanceOf(
      AdvisorRateLimitError,
    );
    expect(db.advisorRun.create).not.toHaveBeenCalled();
  });

  it("completes a run and inserts an AI log row", async () => {
    db.advisorRun.update.mockResolvedValue({
      id: "run-1",
      userId: "mgmt1",
      at: new Date("2026-12-23T10:00:00.000Z"),
      model: "model",
      prompt: "prompt",
      toolCalls: null,
      output: "{}",
      label: "AI-generated · review before use",
      status: "PENDING_REVIEW",
      draft,
      edited: false,
    });
    const row = await completeAdvisorRun({
      runId: "run-1",
      userId: "mgmt1",
      model: "model",
      prompt: "prompt",
      output: "{}",
      draft,
      status: "PENDING_REVIEW",
    });
    expect(row.status).toBe("PENDING_REVIEW");
    expect(db.aiLogEntry.create).toHaveBeenCalled();
  });

  it("refuses a second decision on the same run", async () => {
    db.advisorRun.findUnique.mockResolvedValue({
      id: "run-1",
      userId: "mgmt1",
      model: "model",
      prompt: "prompt",
      toolCalls: null,
      output: "{}",
      label: "label",
      status: "ACCEPTED",
      draft,
      edited: false,
      decision: { id: "dec-1" },
    });
    await expect(
      recordAdvisorDecision({ runId: "run-1", userId: "mgmt1", decision: "REJECTED" }),
    ).rejects.toBeInstanceOf(AdvisorConflictError);
    expect(db.advisorDecision.create).not.toHaveBeenCalled();
  });

  it("records only one decision when concurrent requests race", async () => {
    let decisionCreated = false;
    db.advisorRun.findUnique.mockImplementation(async () => ({
      id: "run-1",
      userId: "mgmt1",
      model: "model",
      prompt: "prompt",
      toolCalls: null,
      output: "{}",
      label: "label",
      status: "PENDING_REVIEW",
      draft,
      edited: false,
      decision: decisionCreated ? { id: "dec-1" } : null,
    }));
    db.advisorDecision.create.mockImplementation(async () => {
      if (decisionCreated) {
        throw new Error("unique violation");
      }
      decisionCreated = true;
      return { id: "dec-1" };
    });
    db.advisorRun.update.mockResolvedValue({
      id: "run-1",
      userId: "mgmt1",
      at: new Date(),
      model: "model",
      prompt: "prompt",
      toolCalls: null,
      output: "{}",
      label: "label",
      status: "ACCEPTED",
      draft,
      edited: false,
    });
    db.advisorRun.findUniqueOrThrow.mockResolvedValue({
      id: "run-1",
      userId: "mgmt1",
      at: new Date(),
      model: "model",
      prompt: "prompt",
      toolCalls: null,
      output: "{}",
      label: "label",
      status: "ACCEPTED",
      draft,
      edited: false,
    });
    await recordAdvisorDecision({ runId: "run-1", userId: "mgmt1", decision: "ACCEPTED" });
    await expect(
      recordAdvisorDecision({ runId: "run-1", userId: "mgmt1", decision: "REJECTED" }),
    ).rejects.toBeInstanceOf(AdvisorConflictError);
    expect(db.advisorDecision.create).toHaveBeenCalledTimes(1);
  });

  it("lists insert-only AI log entries", async () => {
    db.aiLogEntry.findMany.mockResolvedValue([
      {
        id: "log-1",
        at: new Date("2026-12-23T10:00:00.000Z"),
        userId: "mgmt1",
        model: "model",
        prompt: "prompt",
        toolCalls: null,
        output: "{}",
        editedDraft: draft,
        decision: "PENDING_REVIEW",
      },
    ]);
    const rows = await listAiLogEntries("admin1");
    expect(rows).toHaveLength(1);
    expect(rows[0]?.decision).toBe("PENDING_REVIEW");
  });

  it("refuses personal data in edited drafts", async () => {
    await expect(
      recordAdvisorDecision({
        runId: "run-1",
        userId: "mgmt1",
        decision: "ACCEPTED_WITH_EDITS",
        editedDraft: {
          summary: "Reach me at user@example.com",
          recommendations: ["x"],
          trainingOutline: ["y"],
        },
      }),
    ).rejects.toBeInstanceOf(AdvisorInputError);
  });
});