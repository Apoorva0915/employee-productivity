import { beforeEach, describe, expect, it, vi } from "vitest";

const { db, audit } = vi.hoisted(() => ({
  db: {
    $transaction: vi.fn(),
    forecastVersion: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    forecastRow: { create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    technology: { findMany: vi.fn() },
    baselineGroup: { findFirst: vi.fn() },
    project: { findUnique: vi.fn() },
    $queryRaw: vi.fn(),
  },
  audit: { appendAudit: vi.fn() },
}));

vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/logger", () => ({ log: vi.fn() }));
vi.mock("./access", () => ({ appendAudit: (...args: unknown[]) => audit.appendAudit(...args) }));
const { windowMonths } = vi.hoisted(() => ({
  windowMonths: { current: ["2027-01", "2027-02", "2027-03"] },
}));

vi.mock("./landing", () => ({
  forecastWindow: () => windowMonths.current,
}));

import {
  AccessConflictError,
  AccessInputError,
  ForecastUnavailableError,
} from "./types";
import {
  addForecastRows,
  listMonthStatuses,
  openForecastMonth,
  reviseForecastMonth,
  seedPhoenixForecastMonth,
  submitForecastMonth,
} from "./forecast";

const projectId = "project-phoenix";
const month = "2027-02";

function txClient() {
  return {
    forecastVersion: db.forecastVersion,
    forecastRow: db.forecastRow,
    technology: db.technology,
    baselineGroup: db.baselineGroup,
    project: db.project,
    $queryRaw: db.$queryRaw,
    auditEntry: { create: vi.fn() },
  };
}

describe("forecast service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.technology.findMany.mockResolvedValue([{ id: "tech-java" }]);
    db.project.findUnique.mockResolvedValue({
      id: projectId,
      baselineGroups: [{ roleCounts: [{ role: "DEV", headcount: 5 }] }],
    });
    db.baselineGroup.findFirst.mockResolvedValue({
      roleCounts: [{ role: "DEV", headcount: 2 }],
    });
    db.forecastVersion.findMany.mockResolvedValue([]);
    audit.appendAudit.mockResolvedValue(undefined);
    db.$transaction.mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) => fn(txClient()));
    windowMonths.current = ["2027-01", "2027-02", "2027-03"];
  });

  it("opening a not-started month stores nothing", async () => {
    const view = await openForecastMonth(projectId, month, true);
    expect(view.status).toBe("NOT_STARTED");
    expect(view.rows).toEqual([]);
    expect(db.forecastVersion.create).not.toHaveBeenCalled();
  });

  it("saves a valid row and audit entry together", async () => {
    const withRow = {
      id: "fv1",
      projectId,
      month,
      version: 1,
      status: "DRAFT" as const,
      note: "",
      revision: 1,
      rows: [
        {
          id: "row1",
          role: "DEV" as const,
          technologyId: "tech-java",
          skills: "",
          change: 1,
          probability: 80,
          reason: "NEW_PROJECT" as const,
        },
      ],
      submitter: null,
      submittedBy: null,
      submittedAt: null,
    };
    db.forecastVersion.findMany.mockImplementation(async () => {
      if (db.forecastRow.create.mock.calls.length === 0) return [];
      return [withRow];
    });
    db.forecastVersion.create.mockResolvedValue({ ...withRow, revision: 0, rows: [] });
    db.forecastRow.create.mockResolvedValue(withRow.rows[0]);
    db.forecastVersion.updateMany.mockResolvedValue({ count: 1 });
    db.forecastVersion.findUnique.mockResolvedValue({ revision: 1 });

    const saved = await addForecastRows("pm1", projectId, month, 0, [
      { role: "DEV", technologyId: "tech-java", change: 1, probability: 80, reason: "NEW_PROJECT" },
    ], true);
    expect(saved.rows).toHaveLength(1);
    expect(audit.appendAudit).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ action: "ROW_ADD", projectId, month }),
    );
  });

  it("refuses a release that would make headcount negative", async () => {
    db.baselineGroup.findFirst.mockResolvedValue({
      roleCounts: [{ role: "DEV", headcount: 0 }],
    });
    db.forecastVersion.findMany.mockResolvedValue([]);
    db.forecastVersion.create.mockResolvedValue({
      id: "fv1",
      projectId,
      month,
      version: 1,
      status: "DRAFT",
      note: "",
      revision: 0,
      rows: [],
      submitter: null,
      submittedBy: null,
      submittedAt: null,
    });
    await expect(
      addForecastRows("pm1", projectId, month, 0, [
        { role: "DEV", technologyId: "tech-java", change: -1, probability: 80, reason: "EXISTING_ACCOUNT" },
      ], true),
    ).rejects.toBeInstanceOf(AccessInputError);
    expect(audit.appendAudit).not.toHaveBeenCalled();
  });

  it("refuses a stale draft save", async () => {
    db.forecastVersion.findMany.mockResolvedValue([
      {
        id: "fv1",
        projectId,
        month,
        version: 1,
        status: "DRAFT",
        note: "",
        revision: 2,
        rows: [],
        submitter: null,
        submittedBy: null,
        submittedAt: null,
      },
    ]);
    await expect(
      addForecastRows("pm1", projectId, month, 0, [
        { role: "DEV", technologyId: "tech-java", change: 1, probability: 80, reason: "NEW_PROJECT" },
      ], true),
    ).rejects.toBeInstanceOf(AccessConflictError);
  });

  it("returns the already submitted month on a second submit", async () => {
    db.$queryRaw.mockResolvedValue([]);
    db.forecastVersion.findMany.mockResolvedValue([
      {
        id: "fv1",
        projectId,
        month,
        version: 1,
        status: "FINAL",
        note: "",
        revision: 1,
        rows: [],
        submittedBy: "pm1",
        submittedAt: new Date("2026-12-23T00:00:00Z"),
        submitter: { id: "pm1", email: "pm@x.com", forecasterPersona: null },
      },
    ]);
    const result = await submitForecastMonth("pm1", projectId, month, 1, true);
    expect(result.versionStatus).toBe("FINAL");
    expect(db.forecastVersion.update).not.toHaveBeenCalled();
  });

  it("refuses a second revise when a draft exists", async () => {
    db.forecastVersion.findMany.mockResolvedValue([
      {
        id: "fv2",
        projectId,
        month,
        version: 2,
        status: "DRAFT",
        note: "",
        revision: 0,
        rows: [],
        submitter: null,
        submittedBy: null,
        submittedAt: null,
      },
      {
        id: "fv1",
        projectId,
        month,
        version: 1,
        status: "FINAL",
        note: "",
        revision: 0,
        rows: [],
        submitter: null,
        submittedBy: null,
        submittedAt: null,
      },
    ]);
    await expect(reviseForecastMonth("pm1", projectId, month, true)).rejects.toBeInstanceOf(AccessConflictError);
  });

  it("includes net change in month status", async () => {
    db.forecastVersion.findMany.mockResolvedValue([
      {
        projectId,
        month: "2027-01",
        status: "FINAL",
        version: 1,
        rows: [{ change: 2, role: "DEV", technologyId: "t", skills: "", probability: 80, reason: "NEW_PROJECT", id: "r" }],
      },
    ]);
    const statuses = await listMonthStatuses([projectId], ["2027-01", "2027-02"]);
    expect(statuses.find((s) => s.month === "2027-01")?.netChange).toBe(2);
    expect(statuses.find((s) => s.month === "2027-02")?.status).toBe("NOT_STARTED");
  });

  it("submits a not-started month with no rows as no change", async () => {
    const created = {
      id: "fv1",
      projectId,
      month,
      version: 1,
      status: "DRAFT" as const,
      note: "",
      revision: 0,
      rows: [],
      submitter: null,
      submittedBy: null,
      submittedAt: null,
    };
    const submitted = {
      ...created,
      status: "FINAL" as const,
      submittedBy: "pm1",
      submittedAt: new Date("2026-12-23T00:00:00Z"),
      submitter: { id: "pm1", email: "pm@x.com", forecasterPersona: null },
    };
    db.forecastVersion.create.mockResolvedValue(created);
    db.forecastVersion.update.mockResolvedValue(submitted);
    db.forecastVersion.findMany.mockImplementation(async () => {
      if (db.forecastVersion.update.mock.calls.length === 0) return [];
      return [submitted];
    });
    const result = await submitForecastMonth("pm1", projectId, month, 0, true);
    expect(result.versionStatus).toBe("FINAL");
    expect(result.rows).toEqual([]);
    expect(audit.appendAudit).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ action: "SUBMIT", projectId, month }),
    );
  });

  it("does not move the demo submission when the forecast window advances", async () => {
    db.forecastVersion.findFirst.mockResolvedValue({ id: "old", month: "2027-01", status: "FINAL" });
    windowMonths.current = ["2027-02", "2027-03", "2027-04"];
    await expect(seedPhoenixForecastMonth(txClient() as never, "pm1", projectId)).resolves.toBe("unchanged");
    expect(db.forecastVersion.create).not.toHaveBeenCalled();
  });

  it("maps database failure to forecast unavailable", async () => {
    db.forecastVersion.findMany.mockRejectedValue(new Error("db down"));
    await expect(listMonthStatuses([projectId], [month])).rejects.toBeInstanceOf(ForecastUnavailableError);
  });
});