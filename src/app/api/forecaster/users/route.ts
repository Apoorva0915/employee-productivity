import { NextResponse } from "next/server";
import { listAdminUsers } from "@/lib/forecaster/access";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";
import { log } from "@/lib/logger";

export async function GET() {
  const started = Date.now();
  const access = await requireForecasterAccess("users");
  if (!access.ok) return access.response;
  try {
    const users = await listAdminUsers();
    log("info", "forecaster_users_read", {
      userId: access.context.user.id,
      durationMs: Date.now() - started,
    });
    return NextResponse.json({ users });
  } catch (err) {
    return forecasterError(err);
  }
}
