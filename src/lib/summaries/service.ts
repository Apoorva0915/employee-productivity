import { generateNarrativeViaLangGraph } from "@/lib/bedrock/langgraph";
import { log } from "@/lib/logger";
import {
  aggregateSummaryForUser,
  type AggregatedSummary,
  type SummaryListItem,
} from "@/lib/summaries/aggregator";

export type SummaryPayload = AggregatedSummary & {
  narrative: string | null;
  bedrockError: boolean;
};

export type NarrativePort = (input: {
  period: "daily" | "weekly";
  completedCount: number;
  pendingCount: number;
  overdueCount: number;
}) => Promise<string>;

let narrativePort: NarrativePort = generateNarrativeViaLangGraph;

/** Injectable narrative client for tests (Bedrock/LangGraph). */
export function setNarrativePort(port: NarrativePort | null) {
  narrativePort = port ?? generateNarrativeViaLangGraph;
}

async function withNarrative(base: AggregatedSummary): Promise<SummaryPayload> {
  try {
    const narrative = await narrativePort({
      period: base.period,
      completedCount: base.completedCount,
      pendingCount: base.pendingCount,
      overdueCount: base.overdueCount,
    });
    return { ...base, narrative, bedrockError: false };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    log("warn", "bedrock_narrative_failed", {
      period: base.period,
      message: message.slice(0, 300),
    });
    return { ...base, narrative: null, bedrockError: true };
  }
}

export async function buildDailySummary(subjectUserId: string, ref: Date = new Date()) {
  const base = await aggregateSummaryForUser(subjectUserId, "daily", ref);
  return withNarrative(base);
}

export async function buildWeeklySummary(subjectUserId: string, ref: Date = new Date()) {
  const base = await aggregateSummaryForUser(subjectUserId, "weekly", ref);
  return withNarrative(base);
}

export type { SummaryListItem };
