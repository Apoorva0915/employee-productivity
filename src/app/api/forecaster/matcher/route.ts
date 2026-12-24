import { NextResponse } from "next/server";
import { log } from "@/lib/logger";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";
import { loadMatcherResult, logMatcherTiming } from "@/lib/forecaster/matcher";
import { CatalogUnavailableError, ForecastUnavailableError } from "@/lib/forecaster/types";

export async function GET() {
  const started = Date.now();
  const access = await requireForecasterAccess("advisor");
  if (!access.ok) return access.response;
  try {
    const result = await loadMatcherResult(access.context.forecastWindow.months);
    logMatcherTiming(started, access.context.user.id);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof CatalogUnavailableError || err instanceof ForecastUnavailableError) {
      log("error", "forecaster_matcher_failed", {
        actorUserId: access.context.user.id,
        durationMs: Date.now() - started,
      });
      return forecasterError(err);
    }
    log("error", "forecaster_matcher_failed", {
      actorUserId: access.context.user.id,
      durationMs: Date.now() - started,
    });
    return forecasterError(err);
  }
}