import { NextResponse } from "next/server";
import { log } from "@/lib/logger";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";
import {
  getTracker,
  logReportTiming,
  REPORT_REQUEST_BUDGET_MS,
} from "@/lib/forecaster/report";
import { ReportUnavailableError } from "@/lib/forecaster/types";

export async function GET() {
  const started = Date.now();
  const access = await requireForecasterAccess("tracker");
  if (!access.ok) return access.response;
  try {
    const tracker = await getTracker(access.context.forecastWindow.months);
    if (Date.now() - started >= REPORT_REQUEST_BUDGET_MS) {
      throw new ReportUnavailableError("Request deadline exceeded");
    }
    logReportTiming("tracker", started, access.context.user.id);
    return NextResponse.json(tracker);
  } catch (err) {
    log("error", "forecaster_tracker_failed", {
      route: "tracker",
      actorUserId: access.context.user.id,
      outcome: "unavailable",
      durationMs: Date.now() - started,
    });
    return forecasterError(err);
  }
}