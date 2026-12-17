import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api/auth";
import { problemResponse } from "@/lib/api/problem";
import { authorizeForSubject } from "@/lib/tasks/gate";
import { summariesQuerySchema } from "@/lib/summaries/gate";
import { buildDailySummary, buildWeeklySummary } from "@/lib/summaries/service";

export async function handleGetSummary(
  req: NextRequest,
  period: "daily" | "weekly",
) {
  const auth = await requireSession();
  if ("response" in auth) return auth.response;

  // Legacy open `userId` is ignored — never used as subject override.
  const rawSubject = req.nextUrl.searchParams.get("subjectUserId");
  const parsedQuery = summariesQuerySchema.safeParse({
    subjectUserId: rawSubject === null ? undefined : rawSubject,
  });
  if (!parsedQuery.success) {
    return problemResponse(422, "Validation Failed", "Invalid subjectUserId");
  }

  const subjectUserId = parsedQuery.data.subjectUserId ?? auth.user.userId;
  const denied = await authorizeForSubject(auth.user.userId, subjectUserId, "read");
  if (denied) return denied;

  const summary =
    period === "daily"
      ? await buildDailySummary(subjectUserId)
      : await buildWeeklySummary(subjectUserId);

  return NextResponse.json({
    completedCount: summary.completedCount,
    pendingCount: summary.pendingCount,
    overdueCount: summary.overdueCount,
    narrative: summary.narrative,
    bedrockError: summary.bedrockError,
    // Additive S4 list fields (not required by C4)
    completed: summary.completed,
    pending: summary.pending,
    period: summary.period,
    start: summary.start,
    end: summary.end,
  });
}
