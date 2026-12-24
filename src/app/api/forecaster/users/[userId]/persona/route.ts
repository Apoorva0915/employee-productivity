import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { problemResponse } from "@/lib/api/problem";
import { changePersona, listAdminUsers } from "@/lib/forecaster/access";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";
import { log } from "@/lib/logger";

const bodySchema = z.object({
  persona: z.enum(["NONE", "PROJECT_MANAGER", "MANAGEMENT"]),
});

export async function PUT(req: NextRequest, ctx: { params: Promise<{ userId: string }> }) {
  const access = await requireForecasterAccess("users");
  if (!access.ok) return access.response;
  const { userId } = await ctx.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return problemResponse(400, "Bad Request", "Invalid request body");
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return problemResponse(400, "Bad Request", "Invalid persona");
  }
  try {
    await changePersona(access.context.user.id, userId, parsed.data.persona);
    const users = await listAdminUsers();
    const user = users.find((row) => row.id === userId);
    return NextResponse.json(user);
  } catch (err) {
    log("warn", "forecaster_persona_change_refused", {
      actorUserId: access.context.user.id,
      targetUserId: userId,
    });
    return forecasterError(err);
  }
}
