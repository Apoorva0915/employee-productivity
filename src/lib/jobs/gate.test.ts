import { afterEach, describe, expect, it } from "vitest";
import { tokensEqual, verifyJobToken } from "./gate";

describe("JobTokenGate", () => {
  afterEach(() => {
    delete process.env.DIGEST_JOB_TOKEN;
  });

  it("denies when X-Job-Token is missing", () => {
    expect(verifyJobToken(null, "secret")).toEqual({ ok: false, reason: "missing" });
    expect(verifyJobToken("", "secret")).toEqual({ ok: false, reason: "missing" });
  });

  it("denies when token does not match", () => {
    expect(verifyJobToken("wrong", "secret")).toEqual({ ok: false, reason: "mismatch" });
  });

  it("denies all when DIGEST_JOB_TOKEN is unset or empty", () => {
    expect(verifyJobToken("anything", undefined)).toEqual({ ok: false, reason: "unset_env" });
    expect(verifyJobToken("anything", "")).toEqual({ ok: false, reason: "unset_env" });
  });

  it("allows when presented token matches env", () => {
    expect(verifyJobToken("secret", "secret")).toEqual({ ok: true });
  });

  it("uses timing-safe compare for equal-length tokens", () => {
    expect(tokensEqual("abc", "abc")).toBe(true);
    expect(tokensEqual("abc", "abd")).toBe(false);
    expect(tokensEqual("ab", "abc")).toBe(false);
  });
});
