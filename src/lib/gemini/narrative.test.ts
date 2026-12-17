import { afterEach, describe, expect, it, vi } from "vitest";
import { invokeGemini } from "@/lib/gemini/narrative";

describe("invokeGemini", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;
  });

  it("throws when GEMINI_API_KEY is missing", async () => {
    await expect(invokeGemini("hi")).rejects.toThrow("GEMINI_API_KEY");
  });

  it("returns candidate text from generateContent", async () => {
    process.env.GEMINI_API_KEY = "test-key";
    process.env.GEMINI_MODEL = "gemini-3.5-flash-lite";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () =>
          JSON.stringify({
            candidates: [
              { content: { parts: [{ text: "Nice progress today." }] } },
            ],
          }),
      }),
    );

    await expect(invokeGemini("summarize")).resolves.toBe(
      "Nice progress today.",
    );
    expect(fetch).toHaveBeenCalledOnce();
  });
});
