import { NextResponse } from "next/server";
import { openForecastMonth } from "@/lib/forecaster/forecast";
import { forecasterError } from "@/lib/forecaster/http";
import { requireForecastProject } from "@/lib/forecaster/forecast-http";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string; month: string }> },
) {
  const { projectId, month } = await params;
  const gate = await requireForecastProject(projectId, "view");
  if (!gate.ok) return gate.response;
  try {
    const body = await openForecastMonth(projectId, month, gate.canEdit);
    return NextResponse.json(body);
  } catch (err) {
    return forecasterError(err);
  }
}