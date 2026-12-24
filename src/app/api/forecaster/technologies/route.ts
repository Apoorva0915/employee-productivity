import { NextResponse } from "next/server";
import { authorizeProject } from "@/lib/forecaster/access";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";
import { problemResponse } from "@/lib/api/problem";
import { listTechnologies, resolveProjectActivity } from "@/lib/forecaster/projects";

export async function GET(request: Request) {
  const access = await requireForecasterAccess("projects");
  if (!access.ok) return access.response;
  const projectId = new URL(request.url).searchParams.get("projectId")?.trim() || undefined;
  if (projectId) {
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
      return problemResponse(
        projectAccess.status,
        projectAccess.status === 403 ? "Forbidden" : "Unauthorized",
        projectAccess.detail,
      );
    }
  }
  try {
    const technologies = await listTechnologies(access.context.user.id, projectId);
    return NextResponse.json({ technologies });
  } catch (err) {
    return forecasterError(err);
  }
}