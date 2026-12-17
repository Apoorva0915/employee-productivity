import { prisma } from "@/lib/db";

export type AuthorizeAction = "read" | "mutate" | "admin";

export type AuthorizeInput = {
  actorUserId: string | null | undefined;
  targetUserId: string;
  action: AuthorizeAction;
};

export type AuthorizeResult =
  | { allowed: true }
  | { allowed: false; reason: "unauthenticated" | "forbidden" };

export async function authorize(input: AuthorizeInput): Promise<AuthorizeResult> {
  const actorUserId = input.actorUserId?.trim();
  if (!actorUserId) {
    return { allowed: false, reason: "unauthenticated" };
  }

  if (input.action === "admin") {
    const actor = await prisma.user.findUnique({
      where: { id: actorUserId },
      select: { role: true },
    });
    if (!actor) {
      return { allowed: false, reason: "unauthenticated" };
    }
    if (actor.role !== "pilot_admin") {
      return { allowed: false, reason: "forbidden" };
    }
    return { allowed: true };
  }

  if (actorUserId === input.targetUserId) {
    return { allowed: true };
  }

  if (input.action === "read") {
    const edge = await prisma.managerReportee.findFirst({
      where: { managerId: actorUserId, reporteeId: input.targetUserId },
    });
    if (edge) {
      return { allowed: true };
    }
  }

  return { allowed: false, reason: "forbidden" };
}