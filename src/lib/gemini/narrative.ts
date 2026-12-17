import { log } from "@/lib/logger";

/**
 * Gemini free-tier narrative via generateContent.
 * Default model is a current Flash Lite ID; override with GEMINI_MODEL.
 */
export async function invokeGemini(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  log("debug", "gemini_invoke", { model });

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: 256,
        temperature: 0.4,
      },
    }),
  });

  const raw = await res.text();
  if (!res.ok) {
    throw new Error(`Gemini HTTP ${res.status}: ${raw.slice(0, 240)}`);
  }

  const decoded = JSON.parse(raw) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const text =
    decoded.candidates?.[0]?.content?.parts
      ?.map((p) => p.text)
      .filter((t): t is string => Boolean(t?.trim()))
      .join("\n")
      .trim() ?? "";

  if (!text) {
    throw new Error("Empty Gemini response");
  }
  return text;
}
