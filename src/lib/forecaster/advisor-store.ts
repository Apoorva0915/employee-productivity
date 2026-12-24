import { Prisma, type AdvisorDecisionKind, type AdvisorRunStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { log } from "@/lib/logger";
import { containsPersonalData } from "./personal-data";
import {
  AdvisorConflictError,
  AdvisorInputError,
  AdvisorRateLimitError,
  AdvisorUnavailableError,
  type AdvisorDraft,
  type AiLogEntry,
  type PrismaTransaction,
} from "./types";

const ADVISOR_LABEL = "AI-generated · review before use";
const RATE_LIMIT_RUNS = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

export type AdvisorRunRecord = {
  id: string;
  userId: string;
  at: Date;
  model: string;
  prompt: string;
  toolCalls: unknown;
  output: string | null;
  label: string;
  status: AdvisorRunStatus;
  draft: AdvisorDraft | null;
  edited: boolean;
};

function parseDraft(value: unknown): AdvisorDraft | null {
  if (!value || typeof value !== "object") return null;
  const draft = value as AdvisorDraft;
  if (typeof draft.summary !== "string") return null;
  if (!Array.isArray(draft.recommendations) || !Array.isArray(draft.trainingOutline)) return null;
  if (!draft.recommendations.every((item) => typeof item === "string")) return null;
  if (!draft.trainingOutline.every((item) => typeof item === "string")) return null;
  return draft;
}

function toView(row: AdvisorRunRecord) {
  return {
    id: row.id,
    at: row.at.toISOString(),
    model: row.model,
    label: row.label,
    status: row.status as AiLogEntry["decision"],
    draft: row.draft,
    edited: row.edited,
  };
}

async function insertAiLog(
  tx: PrismaTransaction,
  entry: {
    userId: string;
    model: string;
    prompt: string;
    toolCalls?: unknown;
    output?: string | null;
    editedDraft?: AdvisorDraft | null;
    decision: AdvisorRunStatus;
    advisorRunId: string;
    at?: Date;
  },
): Promise<void> {
  const payload = {
    prompt: entry.prompt,
    toolCalls: entry.toolCalls ?? null,
    output: entry.output ?? null,
    editedDraft: entry.editedDraft ?? null,
  };
  if (containsPersonalData(payload)) {
    throw new AdvisorInputError("Advisor content contains personal data");
  }
  await tx.aiLogEntry.create({
    data: {
      userId: entry.userId,
      model: entry.model,
      prompt: entry.prompt,
      toolCalls: entry.toolCalls as Prisma.InputJsonValue | undefined,
      output: entry.output,
      editedDraft: entry.editedDraft as Prisma.InputJsonValue | undefined,
      decision: entry.decision,
      advisorRunId: entry.advisorRunId,
      at: entry.at,
    },
  });
}

export async function reserveAdvisorRun(userId: string, model: string, prompt: string): Promise<string> {
  const since = new Date(Date.now() - RATE_LIMIT_WINDOW_MS);
  try {
    return await prisma.$transaction(async (tx) => {
      const recent = await tx.advisorRun.count({
        where: { userId, at: { gte: since } },
      });
      if (recent >= RATE_LIMIT_RUNS) {
        throw new AdvisorRateLimitError("You can start 5 advisor runs in 10 minutes. Try again later.");
      }
      const run = await tx.advisorRun.create({
        data: {
          userId,
          model,
          prompt,
          label: ADVISOR_LABEL,
          status: "UNAVAILABLE",
        },
      });
      return run.id;
    });
  } catch (err) {
    if (
      err instanceof AdvisorRateLimitError ||
      err instanceof AdvisorInputError ||
      err instanceof AdvisorUnavailableError
    ) {
      throw err;
    }
    log("error", "advisor_reserve_failed", { userId });
    throw new AdvisorUnavailableError();
  }
}

export async function completeAdvisorRun(options: {
  runId: string;
  userId: string;
  model: string;
  prompt: string;
  toolCalls?: unknown;
  output: string | null;
  draft: AdvisorDraft | null;
  status: "PENDING_REVIEW" | "UNAVAILABLE";
}): Promise<AdvisorRunRecord> {
  if (options.draft && containsPersonalData(options.draft)) {
    throw new AdvisorInputError("Advisor draft contains personal data");
  }
  if (containsPersonalData({ prompt: options.prompt, output: options.output })) {
    throw new AdvisorInputError("Advisor content contains personal data");
  }
  try {
    return await prisma.$transaction(async (tx) => {
      const updated = await tx.advisorRun.update({
        where: { id: options.runId },
        data: {
          model: options.model,
          prompt: options.prompt,
          toolCalls: options.toolCalls as Prisma.InputJsonValue | undefined,
          output: options.output,
          status: options.status,
          draft: options.draft as Prisma.InputJsonValue | undefined,
        },
      });
      await insertAiLog(tx, {
        userId: options.userId,
        model: options.model,
        prompt: options.prompt,
        toolCalls: options.toolCalls,
        output: options.output,
        editedDraft: options.draft,
        decision: options.status,
        advisorRunId: options.runId,
        at: updated.at,
      });
      return {
        ...updated,
        draft: parseDraft(updated.draft),
        toolCalls: updated.toolCalls,
      };
    });
  } catch (err) {
    if (err instanceof AdvisorInputError) throw err;
    log("error", "advisor_complete_failed", { runId: options.runId });
    throw new AdvisorUnavailableError();
  }
}

export async function getAdvisorRun(runId: string): Promise<AdvisorRunRecord | null> {
  const row = await prisma.advisorRun.findUnique({ where: { id: runId } });
  if (!row) return null;
  return { ...row, draft: parseDraft(row.draft), toolCalls: row.toolCalls };
}

export async function recordAdvisorDecision(options: {
  runId: string;
  userId: string;
  decision: AdvisorDecisionKind;
  editedDraft?: AdvisorDraft | null;
}): Promise<AdvisorRunRecord> {
  if (options.editedDraft && containsPersonalData(options.editedDraft)) {
    throw new AdvisorInputError("Edited draft contains personal data");
  }
  if (
    (options.decision === "ACCEPTED" || options.decision === "ACCEPTED_WITH_EDITS") &&
    containsPersonalData(options.editedDraft ?? null)
  ) {
    throw new AdvisorInputError("Edited draft contains personal data");
  }
  try {
    return await prisma.$transaction(async (tx) => {
      const run = await tx.advisorRun.findUnique({
        where: { id: options.runId },
        include: { decision: true },
      });
      if (!run) {
        throw new AdvisorConflictError("Advisor run is not available for a decision");
      }
      if (run.decision) {
        throw new AdvisorConflictError("This advisor run already has a decision");
      }
      if (run.status !== "PENDING_REVIEW") {
        throw new AdvisorConflictError("Advisor run is not pending review");
      }
      const draft = parseDraft(run.draft);
      if (!draft) {
        throw new AdvisorConflictError("Advisor run has no valid draft");
      }
      const draftForDecision =
        options.decision === "ACCEPTED_WITH_EDITS" ? options.editedDraft ?? null : draft;
      if (
        (options.decision === "ACCEPTED" || options.decision === "ACCEPTED_WITH_EDITS") &&
        containsPersonalData(draftForDecision)
      ) {
        throw new AdvisorInputError("Draft contains personal data");
      }
      if (options.decision === "ACCEPTED_WITH_EDITS" && !options.editedDraft) {
        throw new AdvisorConflictError("Accept with edits requires an edited draft");
      }

      const nextStatus: AdvisorRunStatus =
        options.decision === "ACCEPTED"
          ? "ACCEPTED"
          : options.decision === "ACCEPTED_WITH_EDITS"
            ? "ACCEPTED_WITH_EDITS"
            : "REJECTED";

      await tx.advisorRun.update({
        where: { id: options.runId },
        data: {
          status: nextStatus,
          edited: options.decision === "ACCEPTED_WITH_EDITS",
          draft:
            options.decision === "ACCEPTED_WITH_EDITS"
              ? (options.editedDraft as Prisma.InputJsonValue)
              : run.draft === null
                ? Prisma.JsonNull
                : (run.draft as Prisma.InputJsonValue),
        },
      });

      await tx.advisorDecision.create({
        data: {
          advisorRunId: options.runId,
          userId: options.userId,
          decision: options.decision,
          editedDraft:
            options.decision === "ACCEPTED_WITH_EDITS"
              ? (options.editedDraft as Prisma.InputJsonValue)
              : undefined,
        },
      });

      await insertAiLog(tx, {
        userId: options.userId,
        model: run.model,
        prompt: run.prompt,
        toolCalls: run.toolCalls,
        output: run.output,
        editedDraft: options.decision === "ACCEPTED_WITH_EDITS" ? options.editedDraft ?? null : draft,
        decision: nextStatus,
        advisorRunId: options.runId,
      });

      const refreshed = await tx.advisorRun.findUniqueOrThrow({ where: { id: options.runId } });
      return { ...refreshed, draft: parseDraft(refreshed.draft), toolCalls: refreshed.toolCalls };
    });
  } catch (err) {
    if (err instanceof AdvisorConflictError || err instanceof AdvisorInputError) throw err;
    log("error", "advisor_decision_failed", { runId: options.runId });
    throw new AdvisorUnavailableError();
  }
}

export async function listAiLogEntries(_actorUserId: string): Promise<AiLogEntry[]> {
  try {
    const rows = await prisma.aiLogEntry.findMany({ orderBy: { at: "desc" } });
    return rows.map((row) => ({
      id: row.id,
      at: row.at.toISOString(),
      userId: row.userId,
      model: row.model,
      prompt: row.prompt,
      toolCalls: row.toolCalls ?? undefined,
      output: row.output,
      editedDraft: parseDraft(row.editedDraft),
      decision: row.decision as AiLogEntry["decision"],
    }));
  } catch (err) {
    log("error", "ai_log_list_failed", {});
    throw new AdvisorUnavailableError("AI log is unavailable");
  }
}

export { toView as advisorRunToView, ADVISOR_LABEL, parseDraft };