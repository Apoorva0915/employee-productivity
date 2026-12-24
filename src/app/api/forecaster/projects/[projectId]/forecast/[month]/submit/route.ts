import { NextResponse } from "next/server";
import { submitForecastMonth } from "@/lib/forecaster/forecast";
import { forecasterError } from "@/lib/forecaster/http";
import { requireForecastProject } from "@/lib/forecaster/forecast-http";
import { AccessInputError } from "@/lib/forecaster/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string; month: string }> },
) {
  const { projectId, month } = await params;
  const gate = await requireForecastProject(projectId, "edit");
  if (!gate.ok) return gate.response;
  let body: { revision?: number; note?: string };
  try {
    body = (await request.json()) as { revision?: number; note?: string };
  } catch {
    return forecasterError(new AccessInputError("Invalid JSON body"));
  }
  if (body.revision === undefined) {
    return forecasterError(new AccessInputError("revision is required"));
  }
  try {
    const monthView = await submitForecastMonth(
      gate.context.user.id,
      projectId,
      month,
      body.revision,
      gate.canEdit,
      body.note,
    );
    return NextResponse.json(monthView);
  } catch (err) {
    return forecasterError(err);
  }
}