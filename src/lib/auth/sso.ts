import { prisma } from "@/lib/db";
import type { UserRole } from "@/lib/session";

export type SsoUser = { id: string; email: string; role: UserRole };

/** Link or create user for SSO identity (BR2.8). */
export async function resolveUserForSso(subject: string, email: string): Promise<SsoUser> {
  const normalizedEmail = email.trim().toLowerCase();
  const bySubject = await prisma.user.findFirst({
    where: { ssoSubject: subject },
  });
  if (bySubject) {
    return { id: bySubject.id, email: bySubject.email, role: bySubject.role };
  }

  const byEmail = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (byEmail) {
    const updated = await prisma.user.update({
      where: { id: byEmail.id },
      data: { ssoSubject: subject },
    });
    return { id: updated.id, email: updated.email, role: updated.role };
  }

  const created = await prisma.user.create({
    data: { email: normalizedEmail, ssoSubject: subject, passwordHash: null },
  });
  return { id: created.id, email: created.email, role: created.role };
}