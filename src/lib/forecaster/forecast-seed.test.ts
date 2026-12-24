import { beforeEach, describe, expect, it, vi } from "vitest";

const { seedPhoenix, logMock } = vi.hoisted(() => ({
  seedPhoenix: vi.fn(),
  logMock: vi.fn(),
}));

vi.mock("./forecast", () => ({
  seedPhoenixForecastMonth: (...args: unknown[]) => seedPhoenix(...args),
}));
vi.mock("@/lib/logger", () => ({ log: (...args: unknown[]) => logMock(...args) }));

import { seedForecastDemo } from "./forecast-seed";

describe("forecast demo seed", () => {
  const tx = {
    user: { findUnique: vi.fn() },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    tx.user.findUnique.mockResolvedValue({ id: "pm1" });
    seedPhoenix.mockResolvedValue("created");
  });

  it("submits the first window month on first seed", async () => {
    await seedForecastDemo(tx as never);
    expect(seedPhoenix).toHaveBeenCalledWith(tx, "pm1", "project-phoenix");
    expect(logMock).toHaveBeenCalledWith("info", "forecaster_forecast_seed", expect.objectContaining({ outcome: "created" }));
  });

  it("leaves an existing submission unchanged on reseed", async () => {
    seedPhoenix.mockResolvedValue("unchanged");
    await seedForecastDemo(tx as never);
    expect(logMock).toHaveBeenCalledWith("info", "forecaster_forecast_seed", expect.objectContaining({ outcome: "unchanged" }));
  });
});