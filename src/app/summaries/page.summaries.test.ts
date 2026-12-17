import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("S4 summary pages", () => {
  it("daily page loads C4 with subjectUserId (not open userId)", () => {
    const source = readFileSync(
      join(process.cwd(), "src/app/summaries/daily/page.tsx"),
      "utf8",
    );
    expect(source).toContain("/api/summaries/daily?subjectUserId=");
    expect(source).not.toMatch(/userId=\$\{/);
    expect(source).toContain('data-testid="summary-bedrock-error"');
    expect(source).toContain("completedCount");
    expect(source).toContain("pendingCount");
    expect(source).toContain("overdueCount");
  });

  it("weekly page loads C4 with subjectUserId and bedrockError banner", () => {
    const source = readFileSync(
      join(process.cwd(), "src/app/summaries/weekly/page.tsx"),
      "utf8",
    );
    expect(source).toContain("/api/summaries/weekly?subjectUserId=");
    expect(source).toContain('data-testid="summary-bedrock-error"');
    expect(source).toContain("completedCount");
  });
});
