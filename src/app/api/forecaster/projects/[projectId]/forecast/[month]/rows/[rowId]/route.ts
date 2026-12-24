import { NextResponse } from "next/server";
import { removeForecastRow, updateForecastRow } from "@/lib/forecaster/forecast";
import { forecasterError } from "@/lib/forecaster/http";
import { requireForecastProject } from "@/lib/forecaster/forecast-http";
import { AccessInputError, type ForecastRowInput } from "@/lib/forecaster/types";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ projectId: string; month: string; rowId: string }> },
) {
  const { projectId, month, rowId } = await params;
  const gate = await requireForecastProject(projectId, "edit");
  if (!gate.ok) return gate.response;
  let body: { revision?: number; row?: ForecastRowInput };
  try {
    body = (await request.json()) as { revision?: number; row?: ForecastRowInput };
  } catch {
    return forecasterError(new AccessInputError("Invalid JSON body"));
  }
  if (body.revision === undefined || !body.row) {
    return forecasterError(new AccessInputError("revision and row are required"));
  }
  try {
    const monthView = await updateForecastRow(
      gate.context.user.id,
      projectId,
      month,
      rowId,
      body.revision,
      body.row,
      gate.canEdit,
    );
    return NextResponse.json(monthView);
  } catch (err) {
    return forecasterError(err);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ projectId: string; month: string; rowId: string }> },
) {
  const { projectId, month, rowId } = await params;
  const gate = await requireForecastProject(projectId, "edit");
  if (!gate.ok) return gate.response;
  const url = new URL(request.url);
  const revisionRaw = url.searchParams.get("revision");
  if (revisionRaw === null) {
    return forecasterError(new AccessInputError("revision is required"));
  }
  const revision = Number(revisionRaw);
  if (!Number.isInteger(revision) || revision < 0) {
    return forecasterError(new AccessInputError("revision must be a non-negative integer"));
  }
  try {
    const monthView = await removeForecastRow(
      gate.context.user.id,
      projectId,
      month,
      rowId,
      revision,
      gate.canEdit,
    );
    return NextResponse.json(monthView);
  } catch (err) {
    return forecasterError(err);
  }
}