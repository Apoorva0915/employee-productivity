import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { problemResponse } from "@/lib/api/problem";
import { reassignOwnership } from "@/lib/forecaster/access";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";

const bodySchema = z.object({
  ownerUserId: z.string().min(1),
});

export async function PUT(req: NextRequest, ctx: { params: Promise<{ projectId: string }> }) {
  const access = await requireForecasterAccess("users");
  if (!access.ok) return access.response;
  const { projectId } = await ctx.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return problemResponse(400, "Bad Request", "Invalid request body");
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return problemResponse(400, "Bad Request", "Invalid owner");
  }
  try {
    const ownership = await reassignOwnership(access.context.user.id, projectId, parsed.data.ownerUserId);
    return NextResponse.json(ownership);
  } catch (err) {
    return forecasterError(err);
  }
}
