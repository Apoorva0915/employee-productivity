import { NextResponse } from "next/server";
import { z } from "zod";
import { authorize, type AuthorizeAction } from "@/lib/authorize";
import { problemResponse } from "@/lib/api/problem";

export const createTaskBodySchema = z.object({
  title: z
    .string()
    .transform((value) => value.trim())
    .pipe(z.string().min(1, "Title is required")),
  dueDate: z.string().optional().nullable(),
});

export const patchTaskBodySchema = z.object({
  title: z
    .string()
    .transform((value) => value.trim())
    .pipe(z.string().min(1, "Title is required"))
    .optional(),
  dueDate: z.string().nullable().optional(),
});

export async function authorizeForSubject(
  actorUserId: string,
  subjectUserId: string,
  action: AuthorizeAction,
): Promise<NextResponse | null> {
  const result = await authorize({ actorUserId, targetUserId: subjectUserId, action });
  if (result.allowed) {
    return null;
  }
  if (result.reason === "unauthenticated") {
    return problemResponse(401, "Unauthorized");
  }
  return problemResponse(403, "Forbidden");
}