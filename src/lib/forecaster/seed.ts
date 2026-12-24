import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { contributions } from "./registry";
import { createOwnership } from "./access";

const DEMO_USERS = [
  {
    email: "pallav.jain@forecaster.example",
    role: "employee" as const,
    persona: "PROJECT_MANAGER" as const,
    displayName: "Pallav Jain",
  },
  {
    email: "hari.shankar@forecaster.example",
    role: "employee" as const,
    persona: "PROJECT_MANAGER" as const,
    displayName: "Hari Shankar",
  },
  {
    email: "sahil.thukral@forecaster.example",
    role: "employee" as const,
    persona: "MANAGEMENT" as const,
    displayName: "Sahil Thukral",
  },
  {
    email: "admin@forecaster.example",
    role: "pilot_admin" as const,
    persona: null,
    displayName: "Forecaster Admin",
  },
];

export async function seedForecasterAccess(password: string) {
  if (!password) {
    throw new Error("FORECASTER_DEMO_PASSWORD must be set");
  }
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.$transaction(async (tx) => {
    for (const demo of DEMO_USERS) {
      const existing = await tx.user.findUnique({
        where: { email: demo.email },
        include: { forecasterDemoSeed: true },
      });
      if (existing) continue;
      await tx.user.create({
        data: {
          email: demo.email,
          passwordHash,
          role: demo.role,
          forecasterDemoSeed: { create: {} },
          ...(demo.persona
            ? { forecasterPersona: { create: { persona: demo.persona, displayName: demo.displayName } } }
            : {}),
        },
      });
    }
    for (const contributor of contributions().seedContributors) {
      await contributor.seed(tx);
    }
  });
}

export async function markedDemoUser(email: string) {
  return prisma.user.findUnique({
    where: { email },
    include: { forecasterDemoSeed: true, forecasterPersona: true },
  });
}

export { createOwnership };
