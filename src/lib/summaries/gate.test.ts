import { describe, expect, it } from "vitest";
import { summariesQuerySchema } from "@/lib/summaries/gate";

describe("summariesQuerySchema", () => {
  it("accepts omitted subjectUserId", () => {
    expect(summariesQuerySchema.safeParse({}).success).toBe(true);
  });

  it("rejects empty subjectUserId", () => {
    expect(summariesQuerySchema.safeParse({ subjectUserId: "" }).success).toBe(false);
  });

  it("accepts non-empty subjectUserId", () => {
    expect(summariesQuerySchema.safeParse({ subjectUserId: "u2" }).success).toBe(true);
  });
});
