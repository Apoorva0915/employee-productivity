import { afterEach, describe, expect, it, vi } from "vitest";
import { log } from "@/lib/logger";

describe("structured logger", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("emits parseable JSON with ts, level, and message", () => {
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    log("info", "hello");
    expect(spy).toHaveBeenCalledTimes(1);
    const parsed = JSON.parse(String(spy.mock.calls[0][0])) as Record<string, unknown>;
    expect(parsed.level).toBe("info");
    expect(parsed.message).toBe("hello");
    expect(typeof parsed.ts).toBe("string");
  });

  it("includes requestId when provided in meta", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    log("error", "boom", { requestId: "req-1", error: "timeout" });
    const parsed = JSON.parse(String(spy.mock.calls[0][0])) as Record<string, unknown>;
    expect(parsed.requestId).toBe("req-1");
    expect(parsed.error).toBe("timeout");
    expect(parsed.level).toBe("error");
  });

  it("does not throw when console writing fails", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {
      throw new Error("console unavailable");
    });
    expect(() => log("warn", "still ok")).not.toThrow();
  });
});
