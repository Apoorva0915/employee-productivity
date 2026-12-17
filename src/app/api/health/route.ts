import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { log } from "@/lib/logger";

/** DB connectivity probe budget (NFR1.2). Keep /api/health public — no session (NFR4.2 / U2 middleware exclude). Module-local only — App Router route modules must not export non-route symbols. */
const PROBE_TIMEOUT_MS = 2000;

async function probeDatabase(): Promise<boolean> {
  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("probe timeout")), PROBE_TIMEOUT_MS);
      }),
    ]);
    return true;
  } catch (err) {
    log("warn", "health database probe failed", {
      error: err instanceof Error ? err.message : "probe failed",
    });
    return false;
  }
}

export async function GET() {
  const database = await probeDatabase();
  const status = database ? "ok" : "degraded";
  // C5: always HTTP 200 with { status, database }; never leak secrets or stack traces.
  return NextResponse.json({ status, database }, { status: 200 });
}
