import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api/auth";
import { problemResponse } from "@/lib/api/problem";
import { patchTaskBodySchema } from "@/lib/tasks/gate";
import { mapTaskWithOverdue } from "@/lib/tasks/mapper";
import { authorizeTaskMutation } from "@/lib/tasks/mutate";
import { deleteTask, updateTask } from "@/lib/tasks/repository";
import { TaskStatus } from "@prisma/client";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const auth = await requireSession();
  if ("response" in auth) return auth.response;

  const { id } = await ctx.params;
  const allowed = await authorizeTaskMutation(auth.user.userId, id);
  if ("response" in allowed) return allowed.response;

  if (allowed.task.status !== TaskStatus.pending) {
    return problemResponse(403, "Forbidden", "Only pending tasks can be edited");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return problemResponse(422, "Validation Failed", "Invalid request body");
  }

  const parsed = patchTaskBodySchema.safeParse(body);
  if (!parsed.success) {
    return problemResponse(422, "Validation Failed", "Invalid request body");
  }

  const dueDate =
    parsed.data.dueDate !== undefined
      ? parsed.data.dueDate
        ? new Date(parsed.data.dueDate)
        : null
      : undefined;

  const task = await updateTask(id, allowed.task.userId, {
    title: parsed.data.title,
    dueDate,
  });
  if (!task) {
    return problemResponse(404, "Not Found", "Task not found");
  }
  return NextResponse.json({ task: mapTaskWithOverdue(task) });
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const auth = await requireSession();
  if ("response" in auth) return auth.response;

  const { id } = await ctx.params;
  const allowed = await authorizeTaskMutation(auth.user.userId, id);
  if ("response" in allowed) return allowed.response;

  const ok = await deleteTask(id, allowed.task.userId);
  if (!ok) {
    return problemResponse(404, "Not Found", "Task not found");
  }
  return new NextResponse(null, { status: 204 });
}