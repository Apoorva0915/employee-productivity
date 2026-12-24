import { NextResponse } from "next/server";
import { log } from "@/lib/logger";
import { runAdvisorDraft } from "@/lib/forecaster/advisor";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";
import { loadMatcherResult } from "@/lib/forecaster/matcher";
import {
  AdvisorInputError,
  AdvisorRateLimitError,
  AdvisorUnavailableError,
  CatalogUnavailableError,
  ForecastUnavailableError,
} from "@/lib/forecaster/types";

export async function POST() {
  const started = Date.now();
  const access = await requireForecasterAccess("advisor");
  if (!access.ok) return access.response;
  try {
    const matcher = await loadMatcherResult(access.context.forecastWindow.months);
    const { run } = await runAdvisorDraft(access.context.user.id, matcher);
    return NextResponse.json(run);
  } catch (err) {
    if (err instanceof AdvisorRateLimitError || err instanceof AdvisorInputError) {
      return forecasterError(err);
    }
    log("error", "forecaster_advisor_run_failed", {
      actorUserId: access.context.user.id,
      durationMs: Date.now() - started,
    });
    if (err instanceof CatalogUnavailableError || err instanceof ForecastUnavailableError) {
      return forecasterError(new AdvisorUnavailableError());
    }
    return forecasterError(new AdvisorUnavailableError());
  }
}