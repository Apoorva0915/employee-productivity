import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { problemResponse } from "@/lib/api/problem";
import { contributions } from "@/lib/forecaster/registry";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";
import { log } from "@/lib/logger";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(50),
});

export async function GET(req: NextRequest) {
  const started = Date.now();
  const access = await requireForecasterAccess("audit");
  if (!access.ok) return access.response;
  const params = req.nextUrl.searchParams;
  const parsed = querySchema.safeParse({
    page: params.get("page") ?? undefined,
    pageSize: params.get("pageSize") ?? undefined,
  });
  if (!parsed.success) {
    return problemResponse(400, "Bad Request", "Invalid AI log page");
  }
  const { page, pageSize } = parsed.data;
  try {
    const provider = contributions().aiLog;
    const all = provider ? await provider(access.context.user.id) : [];
    const start = (page - 1) * pageSize;
    const entries = all.slice(start, start + pageSize);
    const hasMore = start + pageSize < all.length;
    log("info", "forecaster_ai_log_read", {
      userId: access.context.user.id,
      durationMs: Date.now() - started,
    });
    return NextResponse.json({ entries, page, pageSize, hasMore });
  } catch (err) {
    return forecasterError(err);
  }
}
