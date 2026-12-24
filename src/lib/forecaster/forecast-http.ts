import { authorizeProject } from "./access";
import { forecasterError, requireForecasterAccess } from "./http";
import { resolveProjectActivity } from "./projects";
import type { AccessContext, Persona } from "./types";
import { problemResponse } from "@/lib/api/problem";

export function canEditForecasts(persona: Persona): boolean {
  return persona === "PROJECT_MANAGER" || persona === "SYSTEM_ADMIN";
}

export async function requireForecastProject(
  projectId: string,
  action: "view" | "edit",
): Promise<{ ok: true; context: AccessContext; canEdit: boolean } | { ok: false; response: Response }> {
  const access = await requireForecasterAccess("forecast");
  if (!access.ok) return access;
  let activity;
  try {
    activity = await resolveProjectActivity(projectId);
  } catch (err) {
    return { ok: false, response: forecasterError(err) };
  }
  if (activity !== "active") {
    return { ok: false, response: problemResponse(404, "Not Found", "Project not found") };
  }
  const projectAccess = await authorizeProject(access.context.user.id, projectId, action);
  if (!projectAccess.ok) {
    return {
      ok: false,
      response: problemResponse(
        projectAccess.status,
        projectAccess.status === 403 ? "Forbidden" : "Unauthorized",
        projectAccess.detail,
      ),
    };
  }
  const canEdit = canEditForecasts(access.context.persona);
  if (action === "edit" && !canEdit) {
    return {
      ok: false,
      response: problemResponse(403, "Forbidden", "Management cannot edit a forecast"),
    };
  }
  return { ok: true, context: access.context, canEdit };
}