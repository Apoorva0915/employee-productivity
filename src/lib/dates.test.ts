import { describe, expect, it } from "vitest";
import { dailyWindowUtc, isOverduePending, startOfTodayUtc, weeklyWindowUtc } from "@/lib/dates";

describe("dates / overdue rules (data model behavior)", () => {
  it("marks pending tasks with due_date before start of today UTC as overdue", () => {
    const now = new Date("2026-03-15T12:00:00.000Z");
    expect(isOverduePending("pending", new Date("2026-03-14"), now)).toBe(true);
    expect(isOverduePending("pending", new Date("2026-03-15"), now)).toBe(false);
    expect(isOverduePending("completed", new Date("2026-03-14"), now)).toBe(false);
    expect(isOverduePending("pending", null, now)).toBe(false);
  });

  it("computes daily window as UTC calendar day", () => {
    const { start, end } = dailyWindowUtc(new Date("2026-03-15T18:30:00.000Z"));
    expect(start.toISOString()).toBe("2026-03-15T00:00:00.000Z");
    expect(end.toISOString()).toBe("2026-03-15T23:59:59.999Z");
  });

  it("computes weekly window Monday–Sunday UTC", () => {
    const { start, end } = weeklyWindowUtc(new Date("2026-03-18T10:00:00.000Z")); // Wednesday
    expect(start.toISOString()).toBe("2026-03-16T00:00:00.000Z");
    expect(end.toISOString()).toBe("2026-03-22T23:59:59.999Z");
  });

  it("startOfTodayUtc truncates to midnight UTC", () => {
    expect(startOfTodayUtc(new Date("2026-01-02T23:59:59.000Z")).toISOString()).toBe(
      "2026-01-02T00:00:00.000Z",
    );
  });
});
