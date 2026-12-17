import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api/auth";
import { problemResponse } from "@/lib/api/problem";
import { authorizeForSubject, createTaskBodySchema } from "@/lib/tasks/gate";
import { mapTaskWithOverdue, mapTasksWithOverdue } from "@/lib/tasks/mapper";
import { createTask, listTasksForUser } from "@/lib/tasks/repository";

export async function GET(req: NextRequest) {
  const auth = await requireSession();
  if ("response" in auth) return auth.response;

  const subjectUserId =
    req.nextUrl.searchParams.get("subjectUserId") ?? auth.user.userId;
  const denied = await authorizeForSubject(auth.user.userId, subjectUserId, "read");
  if (denied) return denied;

  const tasks = await listTasksForUser(subjectUserId);
  return NextResponse.json({ tasks: mapTasksWithOverdue(tasks) });
}

export async function POST(req: NextRequest) {
  const auth = await requireSession();
  if ("response" in auth) return auth.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return problemResponse(422, "Validation Failed", "Invalid request body");
  }

  const parsed = createTaskBodySchema.safeParse(body);
  if (!parsed.success) {
    return problemResponse(422, "Validation Failed", "Invalid request body");
  }

  const dueDate =
    parsed.data.dueDate != null && parsed.data.dueDate !== ""
      ? new Date(parsed.data.dueDate)
      : null;

  const task = await createTask({
    userId: auth.user.userId,
    title: parsed.data.title,
    dueDate,
  });
  return NextResponse.json({ task: mapTaskWithOverdue(task) }, { status: 201 });
}