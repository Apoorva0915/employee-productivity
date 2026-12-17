import { NextRequest, NextResponse } from "next/server";
import { problemResponse } from "@/lib/api/problem";
import { verifyJobToken } from "@/lib/jobs/gate";
import { log } from "@/lib/logger";
import { runDailyDigest } from "@/lib/reminders/service";

export async function handlePostDigestJob(req: NextRequest) {
  const presented = req.headers.get("x-job-token");
  const verdict = verifyJobToken(presented);
  if (!verdict.ok) {
    log("warn", "digest_job_auth_denied", { reason: verdict.reason });
    return problemResponse(401, "Unauthorized", "Valid job token required");
  }

  const triggeredAt = new Date().toISOString();
  const jobId = req.headers.get("x-job-id") ?? undefined;

  try {
    const result = await runDailyDigest({ triggeredAt, jobId: jobId ?? undefined });
    log("info", "digest_job_ok", {
      sent: result.sent,
      skipped: result.skipped,
      triggeredAt,
      ...(jobId ? { jobId } : {}),
    });
    return NextResponse.json(
      { sent: result.sent, skipped: result.skipped },
      { status: 202 },
    );
  } catch (err) {
    log("error", "digest_job_failed", {
      detail: err instanceof Error ? err.message : "unknown",
      ...(jobId ? { jobId } : {}),
    });
    return problemResponse(500, "Digest Job Failed", "Daily digest could not complete");
  }
}
