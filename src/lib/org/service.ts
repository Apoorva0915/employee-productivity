import { prisma } from "@/lib/db";

export type RelationshipRow = {
  id: string;
  managerId: string;
  reporteeId: string;
  managerEmail: string;
  reporteeEmail: string;
  createdAt: Date;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function listRelationships(): Promise<RelationshipRow[]> {
  const rows = await prisma.managerReportee.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      managerId: true,
      reporteeId: true,
      createdAt: true,
      manager: { select: { email: true } },
      reportee: { select: { email: true } },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    managerId: r.managerId,
    reporteeId: r.reporteeId,
    managerEmail: r.manager.email,
    reporteeEmail: r.reportee.email,
    createdAt: r.createdAt,
  }));
}

export async function assignRelationship(
  managerEmail: string,
  reporteeEmail: string,
) {
  const managerKey = normalizeEmail(managerEmail);
  const reporteeKey = normalizeEmail(reporteeEmail);
  if (managerKey === reporteeKey) {
    return { ok: false as const, error: "SELF_LINK" as const };
  }
  const [manager, reportee] = await Promise.all([
    prisma.user.findUnique({
      where: { email: managerKey },
      select: { id: true },
    }),
    prisma.user.findUnique({
      where: { email: reporteeKey },
      select: { id: true },
    }),
  ]);
  if (!manager || !reportee) {
    return { ok: false as const, error: "USER_NOT_FOUND" as const };
  }
  try {
    const row = await prisma.managerReportee.create({
      data: { managerId: manager.id, reporteeId: reportee.id },
      select: {
        id: true,
        managerId: true,
        reporteeId: true,
        createdAt: true,
        manager: { select: { email: true } },
        reportee: { select: { email: true } },
      },
    });
    return {
      ok: true as const,
      relationship: {
        id: row.id,
        managerId: row.managerId,
        reporteeId: row.reporteeId,
        managerEmail: row.manager.email,
        reporteeEmail: row.reportee.email,
        createdAt: row.createdAt,
      } satisfies RelationshipRow,
    };
  } catch {
    return { ok: false as const, error: "DUPLICATE" as const };
  }
}

export async function removeRelationship(id: string) {
  const existing = await prisma.managerReportee.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false as const, error: "NOT_FOUND" as const };
  }
  await prisma.managerReportee.delete({ where: { id } });
  return { ok: true as const };
}

export async function listReporteesForManager(managerId: string) {
  const rows = await prisma.managerReportee.findMany({
    where: { managerId },
    select: {
      reportee: { select: { id: true, email: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((r) => r.reportee);
}
