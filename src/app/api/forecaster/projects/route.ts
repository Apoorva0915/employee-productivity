import { NextResponse } from "next/server";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";
import { listVisibleProjects } from "@/lib/forecaster/projects";

export async function GET() {
  const access = await requireForecasterAccess("projects");
  if (!access.ok) return access.response;
  try {
    const projects = await listVisibleProjects(access.context.user.id);
    return NextResponse.json({ projects });
  } catch (err) {
    return forecasterError(err);
  }
}