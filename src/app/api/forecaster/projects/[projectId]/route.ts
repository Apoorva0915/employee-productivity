import { NextResponse } from "next/server";
import { authorizeProject } from "@/lib/forecaster/access";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";
import { problemResponse } from "@/lib/api/problem";
import { getProjectBaseline, resolveProjectActivity } from "@/lib/forecaster/projects";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const access = await requireForecasterAccess("projects");
  if (!access.ok) return access.response;
  const { projectId } = await params;
  let activity;
  try {
    activity = await resolveProjectActivity(projectId);
  } catch (err) {
    return forecasterError(err);
  }
  if (activity !== "active") {
    return problemResponse(404, "Not Found", "Project not found");
  }
  const projectAccess = await authorizeProject(access.context.user.id, projectId, "view");
  if (!projectAccess.ok) {
    return problemResponse(projectAccess.status, projectAccess.status === 403 ? "Forbidden" : "Unauthorized", projectAccess.detail);
  }
  try {
    const project = await getProjectBaseline(access.context.user.id, projectId);
    return NextResponse.json(project);
  } catch (err) {
    return forecasterError(err);
  }
}