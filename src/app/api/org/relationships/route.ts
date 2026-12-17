import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/api/auth";
import { problemResponse } from "@/lib/api/problem";
import { authorize } from "@/lib/authorize";
import { assignRelationship, listRelationships } from "@/lib/org/service";

export async function GET() {
  const auth = await requireSession();
  if ("response" in auth) {
    return auth.response;
  }

  const decision = await authorize({
    actorUserId: auth.user.userId,
    targetUserId: auth.user.userId,
    action: "admin",
  });
  if (!decision.allowed) {
    const status = decision.reason === "unauthenticated" ? 401 : 403;
    return problemResponse(status, status === 401 ? "Unauthorized" : "Forbidden");
  }

  const items = await listRelationships();
  return NextResponse.json(items);
}

const bodySchema = z.object({
  managerEmail: z.string().trim().email(),
  reporteeEmail: z.string().trim().email(),
});

export async function POST(req: NextRequest) {
  const auth = await requireSession();
  if ("response" in auth) {
    return auth.response;
  }

  const decision = await authorize({
    actorUserId: auth.user.userId,
    targetUserId: auth.user.userId,
    action: "admin",
  });
  if (!decision.allowed) {
    const status = decision.reason === "unauthenticated" ? 401 : 403;
    return problemResponse(status, status === 401 ? "Unauthorized" : "Forbidden");
  }

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return problemResponse(422, "Validation Failed", "Invalid request body");
  }

  const result = await assignRelationship(
    parsed.data.managerEmail,
    parsed.data.reporteeEmail,
  );
  if (!result.ok) {
    if (result.error === "USER_NOT_FOUND") {
      return problemResponse(422, "Validation Failed", "Manager or reportee not found");
    }
    if (result.error === "SELF_LINK") {
      return problemResponse(422, "Validation Failed", "Manager and reportee must differ");
    }
    return problemResponse(409, "Conflict", "Relationship already exists");
  }

  return NextResponse.json(result.relationship, { status: 201 });
}