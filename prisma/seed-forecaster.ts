import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { register } from "node:module";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

function loadLocalEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!existsSync(envPath)) return;
  const text = readFileSync(envPath, "utf8");
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    if (process.env[key] !== undefined) continue;
    const value = line.slice(eq + 1).trim();
    process.env[key] =
      (value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))
        ? value.slice(1, -1)
        : value;
  }
}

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

async function main() {
  loadLocalEnv();
  const password = process.env.FORECASTER_DEMO_PASSWORD?.trim();
  if (!password) {
    console.error("FORECASTER_DEMO_PASSWORD must be set");
    process.exitCode = 1;
    return;
  }
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL must be set");
    process.exitCode = 1;
    return;
  }

  register(pathToFileURL(path.join(process.cwd(), "prisma", "seed-forecaster-hooks.mjs")).href);
  const prisma = new PrismaClient();
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const created: string[] = [];
    await prisma.$transaction(async (tx) => {
      for (const demo of DEMO_USERS) {
        const existing = await tx.user.findUnique({ where: { email: demo.email } });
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
        created.push(demo.email);
      }
      const registryUrl = pathToFileURL(path.join(process.cwd(), "src", "lib", "forecaster", "register-contributions.ts")).href;
      const registry = await import(registryUrl);
      registry.registerContributions();
      const contributionsModule = await import(
        pathToFileURL(path.join(process.cwd(), "src", "lib", "forecaster", "registry.ts")).href
      );
      for (const contributor of contributionsModule.contributions().seedContributors) {
        await contributor.seed(tx);
      }
    });
    console.log(
      created.length > 0
        ? `Forecaster demo seed finished. Created ${created.length} demo user(s).`
        : "Forecaster demo seed finished. Existing demo users were left unchanged.",
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : "Forecaster demo seed failed");
  process.exitCode = 1;
});
