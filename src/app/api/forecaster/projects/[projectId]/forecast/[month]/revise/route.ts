import { NextResponse } from "next/server";
import { reviseForecastMonth } from "@/lib/forecaster/forecast";
import { forecasterError } from "@/lib/forecaster/http";
import { requireForecastProject } from "@/lib/forecaster/forecast-http";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ projectId: string; month: string }> },
) {
  const { projectId, month } = await params;
  const gate = await requireForecastProject(projectId, "edit");
  if (!gate.ok) return gate.response;
  try {
    const monthView = await reviseForecastMonth(gate.context.user.id, projectId, month, gate.canEdit);
    return NextResponse.json(monthView);
  } catch (err) {
    return forecasterError(err);
  }
}