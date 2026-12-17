import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { END, START, StateGraph } from "@langchain/langgraph";
import { invokeGemini } from "@/lib/gemini/narrative";
import { log } from "@/lib/logger";

export type NarrativeInput = {
  period: "daily" | "weekly";
  completedCount: number;
  pendingCount: number;
  overdueCount: number;
};

type GraphState = NarrativeInput & { narrative?: string };

let bedrockInvoker: ((prompt: string) => Promise<string>) | null = null;

export function setBedrockInvoker(invoker: ((prompt: string) => Promise<string>) | null) {
  bedrockInvoker = invoker;
}

async function defaultBedrockInvoke(prompt: string): Promise<string> {
  const region = process.env.BEDROCK_REGION ?? "us-east-1";
  const modelId =
    process.env.BEDROCK_MODEL_ID ?? "us.anthropic.claude-haiku-4-5-20251001-v1:0";
  const client = new BedrockRuntimeClient({ region });
  const body = JSON.stringify({
    anthropic_version: "bedrock-2023-05-31",
    max_tokens: 256,
    messages: [{ role: "user", content: prompt }],
  });
  const res = await client.send(
    new InvokeModelCommand({
      modelId,
      contentType: "application/json",
      accept: "application/json",
      body,
    }),
  );
  const decoded = JSON.parse(new TextDecoder().decode(res.body));
  const text = decoded?.content?.[0]?.text ?? "";
  if (!text) throw new Error("Empty Bedrock response");
  return text.trim();
}

function resolveInvoker(): (prompt: string) => Promise<string> {
  if (bedrockInvoker) return bedrockInvoker;
  const provider = (process.env.NARRATIVE_PROVIDER ?? "gemini").toLowerCase();
  if (provider === "bedrock") return defaultBedrockInvoke;
  return invokeGemini;
}

async function callBedrockNode(state: GraphState): Promise<Partial<GraphState>> {
  const prompt = `Write a short (2-3 sentence) work summary for a ${state.period} period. Completed: ${state.completedCount}, still pending: ${state.pendingCount}, overdue: ${state.overdueCount}.`;
  const invoke = resolveInvoker();
  log("debug", "narrative_invoke", {
    period: state.period,
    provider: process.env.NARRATIVE_PROVIDER ?? "gemini",
  });
  const narrative = await invoke(prompt);
  return { narrative };
}

const graph = new StateGraph<GraphState>({
  channels: {
    period: null,
    completedCount: null,
    pendingCount: null,
    overdueCount: null,
    narrative: null,
  },
})
  .addNode("bedrock", callBedrockNode)
  .addEdge(START, "bedrock")
  .addEdge("bedrock", END);

const compiled = graph.compile();

export async function generateNarrativeViaLangGraph(input: NarrativeInput): Promise<string> {
  const result = await compiled.invoke(input);
  if (!result.narrative) throw new Error("No narrative produced");
  return result.narrative;
}