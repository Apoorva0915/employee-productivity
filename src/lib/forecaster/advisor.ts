import { invokeGemini } from "@/lib/gemini/narrative";
import {
  advisorRunToView,
  completeAdvisorRun,
  reserveAdvisorRun,
} from "./advisor-store";
import { containsPersonalData } from "./personal-data";
import {
  AdvisorInputError,
  AdvisorRateLimitError,
  AdvisorUnavailableError,
  type AdvisorDraft,
  type MatcherResult,
  type MatcherPair,
} from "./types";

export const ADVISOR_TIMEOUT_MS = 30_000;
export const ADVISOR_REVIEW_LABEL = "AI-generated · review before use";

const PROMPT_ALLOW = /^[\s\S]*$/;

export type DraftInvoker = (prompt: string) => Promise<string>;

export function defaultDraftInvoker(): DraftInvoker {
  return invokeGemini;
}

type AggLine = {
  label: MatcherPair["label"];
  role: string;
  technologyId: string;
  skills: string;
  quantity: number;
};

function aggregatePairs(result: MatcherResult): AggLine[] {
  const map = new Map<string, AggLine>();
  for (const pair of result.pairs) {
    const key = [pair.label, pair.demand.role, pair.demand.technologyId, pair.demand.skills].join("|");
    const existing = map.get(key);
    if (existing) {
      existing.quantity += pair.quantity;
    } else {
      map.set(key, {
        label: pair.label,
        role: pair.demand.role,
        technologyId: pair.demand.technologyId,
        skills: pair.demand.skills,
        quantity: pair.quantity,
      });
    }
  }
  return [...map.values()];
}

export function buildAdvisorPrompt(result: MatcherResult): string {
  const lines = aggregatePairs(result);
  const leftovers = result.leftoverReleases
    .map(
      (entry) =>
        `LEFTOVER role=${entry.role} technology=${entry.technologyId} skills=${entry.skills} quantity=${entry.quantity}`,
    )
    .join("\n");
  const body = lines
    .map(
      (line) =>
        `PAIR label=${line.label} role=${line.role} technology=${line.technologyId} skills=${line.skills} quantity=${line.quantity}`,
    )
    .join("\n");
  return [
    "You are a workforce planner. Respond with JSON only.",
    "The JSON must have keys summary (string), recommendations (string array), trainingOutline (string array).",
    "Use only aggregated counts, roles, technologies, and skills from the matcher result below.",
    "Matcher pairs:",
    body || "(none)",
    "Leftover releases:",
    leftovers || "(none)",
  ].join("\n");
}

export function promptIsAllowed(prompt: string): boolean {
  if (!PROMPT_ALLOW.test(prompt)) return false;
  if (containsPersonalData(prompt)) return false;
  return true;
}

export function parseAdvisorDraft(raw: string): AdvisorDraft | null {
  const trimmed = raw.trim();
  const jsonStart = trimmed.indexOf("{");
  const jsonEnd = trimmed.lastIndexOf("}");
  if (jsonStart < 0 || jsonEnd <= jsonStart) return null;
  try {
    const parsed = JSON.parse(trimmed.slice(jsonStart, jsonEnd + 1)) as AdvisorDraft;
    if (typeof parsed.summary !== "string" || !parsed.summary.trim()) return null;
    if (!Array.isArray(parsed.recommendations) || parsed.recommendations.length === 0) return null;
    if (!Array.isArray(parsed.trainingOutline) || parsed.trainingOutline.length === 0) return null;
    if (!parsed.recommendations.every((item) => typeof item === "string" && item.trim())) return null;
    if (!parsed.trainingOutline.every((item) => typeof item === "string" && item.trim())) return null;
    return {
      summary: parsed.summary.trim(),
      recommendations: parsed.recommendations.map((item) => item.trim()),
      trainingOutline: parsed.trainingOutline.map((item) => item.trim()),
    };
  } catch {
    return null;
  }
}

export async function draftAdvisorRecommendation(
  result: MatcherResult,
  options: {
    model: string;
    invoker?: DraftInvoker;
    timeoutMs?: number;
  },
): Promise<{ prompt: string; output: string; draft: AdvisorDraft }> {
  const prompt = buildAdvisorPrompt(result);
  if (!promptIsAllowed(prompt)) {
    throw new AdvisorInputError("Advisor prompt contains disallowed content");
  }
  const invoker = options.invoker ?? defaultDraftInvoker();
  const timeoutMs = options.timeoutMs ?? ADVISOR_TIMEOUT_MS;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const output = await Promise.race([
      invoker(prompt),
      new Promise<string>((_resolve, reject) => {
        timer = setTimeout(() => reject(new AdvisorUnavailableError("Advisor timed out")), timeoutMs);
      }),
    ]);
    const draft = parseAdvisorDraft(output);
    if (!draft || containsPersonalData(draft)) {
      throw new AdvisorUnavailableError("Advisor returned invalid output");
    }
    return { prompt, output, draft };
  } catch (err) {
    if (err instanceof AdvisorInputError || err instanceof AdvisorUnavailableError) throw err;
    throw new AdvisorUnavailableError("Advisor is unavailable");
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function runAdvisorDraft(
  userId: string,
  result: MatcherResult,
  invoker?: DraftInvoker,
) {
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const promptPreview = buildAdvisorPrompt(result);
  if (!promptIsAllowed(promptPreview)) {
    throw new AdvisorInputError("Advisor prompt contains disallowed content");
  }
  const runId = await reserveAdvisorRun(userId, model, promptPreview);
  try {
    const { prompt, output, draft } = await draftAdvisorRecommendation(result, { model, invoker });
    const completed = await completeAdvisorRun({
      runId,
      userId,
      model,
      prompt,
      output,
      draft,
      status: "PENDING_REVIEW",
    });
    return { runId, run: advisorRunToView(completed) };
  } catch (err) {
    if (err instanceof AdvisorRateLimitError) throw err;
    await completeAdvisorRun({
      runId,
      userId,
      model,
      prompt: promptPreview,
      output: null,
      draft: null,
      status: "UNAVAILABLE",
    });
    throw err instanceof AdvisorInputError ? err : new AdvisorUnavailableError();
  }
}