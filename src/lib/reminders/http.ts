import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api/auth";
import { problemResponse } from "@/lib/api/problem";
import { authorizeForSubject } from "@/lib/tasks/gate";
import { remindersQuerySchema } from "@/lib/reminders/gate";
import { getInAppReminders } from "@/lib/reminders/service";

export async function handleGetReminders(req: NextRequest) {
  const auth = await requireSession();
  if ("response" in auth) return auth.response;

  const rawSubject = req.nextUrl.searchParams.get("subjectUserId");
  const parsedQuery = remindersQuerySchema.safeParse({
    subjectUserId: rawSubject === null ? undefined : rawSubject,
  });
  if (!parsedQuery.success) {
    return problemResponse(422, "Validation Failed", "Invalid subjectUserId");
  }
  const subjectUserId = parsedQuery.data.subjectUserId ?? auth.user.userId;
  const denied = await authorizeForSubject(auth.user.userId, subjectUserId, "read");
  if (denied) return denied;

  const items = await getInAppReminders(subjectUserId);
  return NextResponse.json({ items });
}