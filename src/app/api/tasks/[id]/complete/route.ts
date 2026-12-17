import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api/auth";
import { problemResponse } from "@/lib/api/problem";
import { mapTaskWithOverdue } from "@/lib/tasks/mapper";
import { authorizeTaskMutation } from "@/lib/tasks/mutate";
import { updateTask } from "@/lib/tasks/repository";
import { TaskStatus } from "@prisma/client";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: NextRequest, ctx: Ctx) {
  const auth = await requireSession();
  if ("response" in auth) return auth.response;

  const { id } = await ctx.params;
  const allowed = await authorizeTaskMutation(auth.user.userId, id);
  if ("response" in allowed) return allowed.response;

  if (allowed.task.status !== TaskStatus.pending) {
    return problemResponse(403, "Forbidden", "Only pending tasks can be completed");
  }

  const task = await updateTask(id, allowed.task.userId, { status: TaskStatus.completed });
  if (!task) {
    return problemResponse(404, "Not Found", "Task not found");
  }
  return NextResponse.json({ task: mapTaskWithOverdue(task) });
}