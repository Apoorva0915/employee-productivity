import { NextResponse } from "next/server";
import { addForecastRows } from "@/lib/forecaster/forecast";
import { forecasterError } from "@/lib/forecaster/http";
import { requireForecastProject } from "@/lib/forecaster/forecast-http";
import { AccessInputError, type ForecastRowInput } from "@/lib/forecaster/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string; month: string }> },
) {
  const { projectId, month } = await params;
  const gate = await requireForecastProject(projectId, "edit");
  if (!gate.ok) return gate.response;
  let body: { revision?: number; rows?: ForecastRowInput[] };
  try {
    body = (await request.json()) as { revision?: number; rows?: ForecastRowInput[] };
  } catch {
    return forecasterError(new AccessInputError("Invalid JSON body"));
  }
  if (body.revision === undefined || !Array.isArray(body.rows) || body.rows.length === 0) {
    return forecasterError(new AccessInputError("revision and rows are required"));
  }
  try {
    const monthView = await addForecastRows(
      gate.context.user.id,
      projectId,
      month,
      body.revision,
      body.rows,
      gate.canEdit,
    );
    return NextResponse.json(monthView);
  } catch (err) {
    return forecasterError(err);
  }
}