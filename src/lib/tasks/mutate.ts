import { NextResponse } from "next/server";
import { authorizeForSubject } from "@/lib/tasks/gate";
import { getTaskById } from "@/lib/tasks/repository";
import { problemResponse } from "@/lib/api/problem";

export async function authorizeTaskMutation(
  actorUserId: string,
  taskId: string,
): Promise<{ task: NonNullable<Awaited<ReturnType<typeof getTaskById>>> } | { response: NextResponse }> {
  const task = await getTaskById(taskId);
  if (!task) {
    return { response: problemResponse(404, "Not Found", "Task not found") };
  }

  const denied = await authorizeForSubject(actorUserId, task.userId, "mutate");
  if (denied) {
    return { response: denied };
  }

  return { task };
}