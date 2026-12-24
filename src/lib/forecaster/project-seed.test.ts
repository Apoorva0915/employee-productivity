import { beforeEach, describe, expect, it, vi } from "vitest";

const tx = vi.hoisted(() => ({
  technology: { findUnique: vi.fn(), create: vi.fn() },
  skillSuggestion: { findFirst: vi.fn(), create: vi.fn() },
  skillAdjacency: { findFirst: vi.fn(), create: vi.fn() },
  project: { findUnique: vi.fn(), create: vi.fn() },
  baselineGroup: { findFirst: vi.fn(), create: vi.fn() },
  baselineRoleCount: { create: vi.fn() },
  user: { findUnique: vi.fn() },
}));

vi.mock("./access", () => ({
  createOwnership: vi.fn(async () => undefined),
}));

import { createOwnership } from "./access";
import { PHOENIX_PROJECT_ID, seedProjectCatalog } from "./project-seed";

describe("project catalog seed", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    tx.technology.findUnique.mockResolvedValue(null);
    tx.technology.create.mockImplementation(async ({ data }: { data: { id: string; name: string } }) => data);
    tx.skillSuggestion.findFirst.mockResolvedValue(null);
    tx.skillSuggestion.create.mockResolvedValue({});
    tx.skillAdjacency.findFirst.mockResolvedValue(null);
    tx.skillAdjacency.create.mockResolvedValue({});
    tx.project.findUnique.mockResolvedValue(null);
    tx.project.create.mockResolvedValue({ id: PHOENIX_PROJECT_ID });
    tx.baselineGroup.findFirst.mockResolvedValue(null);
    tx.baselineGroup.create.mockResolvedValue({ id: "bg1" });
    tx.baselineRoleCount.create.mockResolvedValue({});
    tx.user.findUnique.mockImplementation(async ({ where }: { where: { email: string } }) => {
      if (where.email === "pallav.jain@forecaster.example") return { id: "pm1" };
      if (where.email === "admin@forecaster.example") return { id: "admin" };
      return null;
    });
  });

  it("creates Phoenix and asks access to create ownership", async () => {
    await seedProjectCatalog(tx as never);
    expect(tx.project.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ name: "Phoenix", account: "Enterprise Platform" }),
      }),
    );
    expect(createOwnership).toHaveBeenCalledWith(tx, PHOENIX_PROJECT_ID, "pm1", "admin");
  });

  it("leaves an existing Phoenix project unchanged", async () => {
    tx.project.findUnique.mockResolvedValue({ id: PHOENIX_PROJECT_ID, name: "Phoenix" });
    tx.baselineGroup.findFirst.mockResolvedValue({ id: "existing-bg" });
    await seedProjectCatalog(tx as never);
    expect(tx.project.create).not.toHaveBeenCalled();
    expect(tx.baselineGroup.create).not.toHaveBeenCalled();
    expect(tx.baselineRoleCount.create).not.toHaveBeenCalled();
  });

  it("rolls back when a write fails mid-seed", async () => {
    tx.technology.create.mockRejectedValueOnce(new Error("write failed"));
    await expect(seedProjectCatalog(tx as never)).rejects.toThrow(/write failed/);
    expect(createOwnership).not.toHaveBeenCalled();
  });
});