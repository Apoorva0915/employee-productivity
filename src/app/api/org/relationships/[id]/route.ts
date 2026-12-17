import { NextResponse } from "next/server";
import { requireSession } from "@/lib/api/auth";
import { problemResponse } from "@/lib/api/problem";
import { authorize } from "@/lib/authorize";
import { removeRelationship } from "@/lib/org/service";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, { params }: Params) {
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

  const { id } = await params;
  const result = await removeRelationship(id);
  if (!result.ok) {
    return problemResponse(404, "Not Found", "Relationship not found");
  }

  return new NextResponse(null, { status: 204 });
}