import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "fs";
import path from "path";

const SHELL_DIR = path.join(__dirname);

const FORBIDDEN = [
  "@/lib/auth",
  "@/lib/tasks",
  "@/lib/reminders",
  "@/lib/summaries",
  "@prisma/client",
  "prisma",
  "@aws-sdk/client-bedrock-runtime",
  "@langchain/langgraph",
];

function listSourceFiles(dir: string): string[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".tsx") || f.endsWith(".ts"))
    .filter((f) => !f.includes(".test.") && !f.endsWith(".test.ts"))
    .map((f) => path.join(dir, f));
}

describe("shell import isolation", () => {
  it("shell modules do not import domain services or Prisma/Bedrock", () => {
    const files = listSourceFiles(SHELL_DIR);
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      for (const bad of FORBIDDEN) {
        expect(src.includes(bad), `${path.basename(file)} must not reference ${bad}`).toBe(
          false,
        );
      }
    }
  });

  it("index re-exports AppShell and AuthShell", () => {
    const index = readFileSync(path.join(SHELL_DIR, "index.ts"), "utf8");
    expect(index).toContain("AppShell");
    expect(index).toContain("AuthShell");
  });
});
