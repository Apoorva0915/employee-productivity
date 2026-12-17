import { describe, expect, it } from "vitest";
import { remindersQuerySchema } from "@/lib/reminders/gate";

describe("reminders query validation", () => {
  it("accepts omitted subjectUserId", () => {
    expect(remindersQuerySchema.safeParse({}).success).toBe(true);
  });

  it("rejects empty subjectUserId", () => {
    expect(remindersQuerySchema.safeParse({ subjectUserId: "" }).success).toBe(false);
  });

  it("accepts non-empty subjectUserId", () => {
    expect(remindersQuerySchema.safeParse({ subjectUserId: "u2" }).success).toBe(true);
  });
});