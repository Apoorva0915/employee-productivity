import { log } from "@/lib/logger";
import { seedPhoenixForecastMonth } from "./forecast";
import { PHOENIX_PROJECT_ID } from "./project-seed";
import type { PrismaTransaction } from "./types";

export async function seedForecastDemo(tx: PrismaTransaction): Promise<void> {
  const owner = await tx.user.findUnique({ where: { email: "pallav.jain@forecaster.example" } });
  if (!owner) return;
  const outcome = await seedPhoenixForecastMonth(tx, owner.id, PHOENIX_PROJECT_ID);
  log("info", "forecaster_forecast_seed", { outcome, projectId: PHOENIX_PROJECT_ID });
}