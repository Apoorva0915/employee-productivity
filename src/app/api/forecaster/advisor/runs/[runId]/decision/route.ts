import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { problemResponse } from "@/lib/api/problem";
import { log } from "@/lib/logger";
import { advisorRunToView, recordAdvisorDecision } from "@/lib/forecaster/advisor-store";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";
import { AdvisorUnavailableError } from "@/lib/forecaster/types";

const bodySchema = z.object({
  decision: z.enum(["ACCEPTED", "ACCEPTED_WITH_EDITS", "REJECTED"]),
  editedDraft: z
    .object({
      summary: z.string(),
      recommendations: z.array(z.string()),
      trainingOutline: z.array(z.string()),
    })
    .optional(),
});

type RouteContext = { params: Promise<{ runId: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  const started = Date.now();
  const access = await requireForecasterAccess("advisor");
  if (!access.ok) return access.response;
  const { runId } = await context.params;
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return problemResponse(400, "Bad Request", "Invalid decision body");
  }
  try {
    const updated = await recordAdvisorDecision({
      runId,
      userId: access.context.user.id,
      decision: parsed.data.decision,
      editedDraft: parsed.data.editedDraft ?? null,
    });
    return NextResponse.json(advisorRunToView(updated));
  } catch (err) {
    log("error", "forecaster_advisor_decision_failed", {
      actorUserId: access.context.user.id,
      runId,
      durationMs: Date.now() - started,
    });
    if (err instanceof AdvisorUnavailableError) {
      return forecasterError(err);
    }
    return forecasterError(err);
  }
}