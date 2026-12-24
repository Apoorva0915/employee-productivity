import { NextRequest, NextResponse } from "next/server";
import { log } from "@/lib/logger";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";
import { listTechnologies } from "@/lib/forecaster/projects";
import { orgReportToCsv } from "@/lib/forecaster/report-csv";
import {
  buildOrgReport,
  logReportTiming,
  parseReportQuery,
  REPORT_REQUEST_BUDGET_MS,
} from "@/lib/forecaster/report";
import { AccessInputError, ReportUnavailableError } from "@/lib/forecaster/types";

export async function GET(request: NextRequest) {
  const started = Date.now();
  const access = await requireForecasterAccess("report");
  if (!access.ok) return access.response;
  try {
    const windowMonths = access.context.forecastWindow.months;
    const { view, filters } = parseReportQuery(request.nextUrl.searchParams, windowMonths);
    const technologies = await listTechnologies(access.context.user.id);
    const technologyNames = new Map(technologies.map((row) => [row.id, row.name]));
    const remainingMs = REPORT_REQUEST_BUDGET_MS - (Date.now() - started);
    const report = await buildOrgReport(view, filters, windowMonths, {
      remainingMs,
      technologyNames,
    });
    if (Date.now() - started >= REPORT_REQUEST_BUDGET_MS) {
      throw new ReportUnavailableError("Request deadline exceeded");
    }
    const csv = orgReportToCsv(report);
    if (Date.now() - started >= REPORT_REQUEST_BUDGET_MS) {
      throw new ReportUnavailableError("Request deadline exceeded");
    }
    logReportTiming("report.csv", started, access.context.user.id);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="org-report.csv"',
      },
    });
  } catch (err) {
    if (err instanceof AccessInputError) {
      return forecasterError(err);
    }
    log("error", "forecaster_report_csv_failed", {
      route: "report.csv",
      actorUserId: access.context.user.id,
      outcome: "unavailable",
      durationMs: Date.now() - started,
    });
    return forecasterError(err);
  }
}