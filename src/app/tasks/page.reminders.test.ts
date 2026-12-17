import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("tasks page reminder fetch", () => {
  it("loads C3 GET /api/reminders with subjectUserId (not open userId)", () => {
    const source = readFileSync(join(process.cwd(), "src/app/tasks/page.tsx"), "utf8");
    expect(source).toContain("/api/reminders?subjectUserId=");
    expect(source).not.toContain("/api/reminders/in-app?userId=");
  });
});