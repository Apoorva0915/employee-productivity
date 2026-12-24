import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { problemResponse } from "@/lib/api/problem";
import { forecasterError, requireForecasterAccess } from "@/lib/forecaster/http";
import { log } from "@/lib/logger";

const querySchema = z.object({
  projectId: z.string().min(1).optional(),
  from: z.string().datetime({ offset: true }).optional(),
  to: z.string().datetime({ offset: true }).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(50),
});

export async function GET(req: NextRequest) {
  const started = Date.now();
  const access = await requireForecasterAccess("audit");
  if (!access.ok) return access.response;
  const params = req.nextUrl.searchParams;
  const parsed = querySchema.safeParse({
    projectId: params.get("projectId") ?? undefined,
    from: params.get("from") ?? undefined,
    to: params.get("to") ?? undefined,
    page: params.get("page") ?? undefined,
    pageSize: params.get("pageSize") ?? undefined,
  });
  if (!parsed.success) {
    return problemResponse(400, "Bad Request", "Invalid audit filter");
  }
  const { projectId, from, to, page, pageSize } = parsed.data;
  try {
    const where = {
      ...(projectId ? { projectId } : {}),
      ...(from || to
        ? {
            at: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {}),
            },
          }
        : {}),
    };
    const rows = await prisma.auditEntry.findMany({
      where,
      orderBy: { at: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize + 1,
    });
    const hasMore = rows.length > pageSize;
    const entries = rows.slice(0, pageSize).map((row) => ({
      id: row.id,
      at: row.at.toISOString(),
      actorUserId: row.actorUserId,
      action: row.action,
      projectId: row.projectId,
      month: row.month,
      line: row.line,
      before: row.before,
      after: row.after,
    }));
    log("info", "forecaster_audit_read", {
      userId: access.context.user.id,
      durationMs: Date.now() - started,
    });
    return NextResponse.json({ entries, page, pageSize, hasMore });
  } catch (err) {
    return forecasterError(err);
  }
}
