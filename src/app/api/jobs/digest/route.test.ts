import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { runDailyDigestMock } = vi.hoisted(() => ({
  runDailyDigestMock: vi.fn(),
}));

vi.mock("@/lib/reminders/service", () => ({
  runDailyDigest: (...args: unknown[]) => runDailyDigestMock(...args),
}));

import { POST } from "@/app/api/jobs/digest/route";

function postDigest(headers?: Record<string, string>) {
  return POST(
    new NextRequest("http://localhost/api/jobs/digest", {
      method: "POST",
      headers,
    }),
  );
}

describe("POST /api/jobs/digest (C6)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.DIGEST_JOB_TOKEN = "job-secret";
  });

  afterEach(() => {
    delete process.env.DIGEST_JOB_TOKEN;
  });

  it("returns 401 and does not call C9 when token is missing", async () => {
    const res = await postDigest();
    expect(res.status).toBe(401);
    expect(res.headers.get("content-type")).toContain("application/problem+json");
    expect(runDailyDigestMock).not.toHaveBeenCalled();
  });

  it("returns 401 and does not call C9 when token is wrong", async () => {
    const res = await postDigest({ "x-job-token": "nope" });
    expect(res.status).toBe(401);
    expect(runDailyDigestMock).not.toHaveBeenCalled();
  });

  it("returns 401 when DIGEST_JOB_TOKEN is unset", async () => {
    delete process.env.DIGEST_JOB_TOKEN;
    const res = await postDigest({ "x-job-token": "job-secret" });
    expect(res.status).toBe(401);
    expect(runDailyDigestMock).not.toHaveBeenCalled();
  });

  it("returns 401 when only a session cookie is present", async () => {
    const res = await postDigest({ cookie: "epa_session=fake-session-value" });
    expect(res.status).toBe(401);
    expect(runDailyDigestMock).not.toHaveBeenCalled();
  });

  it("returns 202 { sent, skipped } when token is valid and C9 succeeds", async () => {
    runDailyDigestMock.mockResolvedValue({ sent: 2, skipped: 3 });
    const res = await postDigest({
      "x-job-token": "job-secret",
      "x-job-id": "cron-1",
    });
    expect(res.status).toBe(202);
    await expect(res.json()).resolves.toEqual({ sent: 2, skipped: 3 });
    expect(runDailyDigestMock).toHaveBeenCalledTimes(1);
    const ctx = runDailyDigestMock.mock.calls[0][0] as {
      triggeredAt: string;
      jobId?: string;
    };
    expect(ctx.jobId).toBe("cron-1");
    expect(Number.isNaN(Date.parse(ctx.triggeredAt))).toBe(false);
  });

  it("returns 5xx problem+json when C9 throws", async () => {
    runDailyDigestMock.mockRejectedValue(new Error("db down"));
    const res = await postDigest({ "x-job-token": "job-secret" });
    expect(res.status).toBe(500);
    expect(res.headers.get("content-type")).toContain("application/problem+json");
    const body = await res.json();
    expect(body.title).toBe("Digest Job Failed");
  });
});
