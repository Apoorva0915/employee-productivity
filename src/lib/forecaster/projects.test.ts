import { beforeEach, describe, expect, it, vi } from "vitest";

const { db, access, contributions } = vi.hoisted(() => ({
  db: {
    project: { findMany: vi.fn(), findFirst: vi.fn(), findUnique: vi.fn() },
    projectOwnership: { findMany: vi.fn() },
    technology: { findMany: vi.fn() },
    baselineGroup: { findMany: vi.fn() },
    skillAdjacency: { findMany: vi.fn() },
  },
  access: { getAccessContext: vi.fn() },
  contributions: vi.fn(),
}));

vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/logger", () => ({ log: vi.fn() }));
vi.mock("./access", () => ({ getAccessContext: (...args: unknown[]) => access.getAccessContext(...args) }));
vi.mock("./registry", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./registry")>();
  return {
    ...actual,
    contributions: () => contributions(),
  };
});

import {
  CatalogUnavailableError,
  type MonthStatusView,
} from "./types";
import {
  emptyRoleCounts,
  getProjectBaseline,
  listTechnologies,
  listVisibleProjects,
  monthStatusLabel,
  projectActivityFromStore,
  resolveProjectActivity,
} from "./projects";
import { resetContributionsForTests } from "./registry";

const windowMonths = ["2027-01", "2027-02", "2027-03"] as const;

const phoenix = {
  id: "project-phoenix",
  name: "Phoenix",
  account: "Enterprise Platform",
  active: true,
  updatedAt: new Date("2026-12-20T10:00:00Z"),
  baselineGroups: [
    {
      skills: ["Spring Boot", "Hibernate"],
      updatedAt: new Date("2026-12-20T10:00:00Z"),
      technology: { id: "tech-java", name: "Java" },
      roleCounts: [
        { role: "TL", headcount: 1 },
        { role: "DEV", headcount: 2 },
        { role: "QA", headcount: 0 },
        { role: "BA", headcount: 0 },
        { role: "SM", headcount: 0 },
      ],
    },
  ],
  ownership: {
    ownerUserId: "pm1",
    owner: {
      email: "pallav.jain@forecaster.example",
      forecasterPersona: { displayName: "Pallav Jain" },
    },
  },
};

function pmContext(persona: "PROJECT_MANAGER" | "MANAGEMENT" | "SYSTEM_ADMIN") {
  return {
    ok: true as const,
    context: {
      user: { id: "pm1", email: "pallav.jain@forecaster.example", displayName: "Pallav Jain", role: "employee" },
      persona,
      homePath: "/projects",
      links: [],
      forecastWindow: { timeZone: "Asia/Kolkata" as const, months: windowMonths },
    },
  };
}

describe("project catalog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetContributionsForTests();
    contributions.mockReturnValue({
      monthStatus: async (projectIds: string[], months: string[]) =>
        projectIds.flatMap((projectId) =>
          months.map((month) => ({
            projectId,
            month,
            status: "NOT_STARTED" as const,
            submittedVersion: null,
            hasDraft: false,
            noChange: false,
            netChange: 0,
          })),
        ),
    });
    access.getAccessContext.mockResolvedValue(pmContext("PROJECT_MANAGER"));
  });

  it("sums empty role counts to zero", () => {
    expect(emptyRoleCounts()).toEqual({ TL: 0, DEV: 0, QA: 0, BA: 0, SM: 0 });
  });

  it("labels month statuses for display", () => {
    expect(monthStatusLabel({ month: "2027-01", status: "NOT_STARTED" })).toBe("Not started");
    expect(
      monthStatusLabel({
        month: "2027-01",
        status: "SUBMITTED",
        submittedVersion: 2,
        hasDraft: true,
        noChange: false,
      }),
    ).toBe("Submitted v2");
    expect(
      monthStatusLabel({
        month: "2027-01",
        status: "SUBMITTED",
        submittedVersion: 1,
        hasDraft: false,
        noChange: true,
      }),
    ).toBe("Submitted · no change");
  });

  it("lists only owned active projects for a Project Manager", async () => {
    db.projectOwnership.findMany.mockResolvedValue([{ projectId: "project-phoenix" }]);
    db.project.findMany
      .mockResolvedValueOnce([{ id: "project-phoenix" }])
      .mockResolvedValueOnce([phoenix]);
    const projects = await listVisibleProjects("pm1");
    expect(projects).toHaveLength(1);
    expect(projects[0].owner.displayName).toBe("Pallav Jain");
    expect(projects[0].baselineByRole.DEV).toBe(2);
    expect(projects[0].months).toHaveLength(3);
    expect(projects[0].months.every((m) => m.status === "NOT_STARTED")).toBe(true);
  });

  it("shows every active project for Management", async () => {
    access.getAccessContext.mockResolvedValue(pmContext("MANAGEMENT"));
    db.project.findMany.mockResolvedValueOnce([{ id: "project-phoenix" }]).mockResolvedValueOnce([phoenix]);
    const projects = await listVisibleProjects("mgmt1");
    expect(projects).toHaveLength(1);
    expect(db.projectOwnership.findMany).not.toHaveBeenCalled();
  });

  it("resolves activity from the registered provider and project store", async () => {
    contributions.mockReturnValue({
      projectActivity: async () => "active",
    });
    await expect(resolveProjectActivity("project-phoenix")).resolves.toBe("active");
    db.project.findUnique.mockResolvedValueOnce(null);
    await expect(projectActivityFromStore("missing")).resolves.toBe("unknown");
  });

  it("returns earlier months outside the forecast window on baseline detail", async () => {
    const views: MonthStatusView[] = [
      {
        projectId: "project-phoenix",
        month: "2027-01",
        status: "SUBMITTED",
        submittedVersion: 1,
        hasDraft: false,
        noChange: false,
        netChange: 2,
      },
      {
        projectId: "project-phoenix",
        month: "2026-11",
        status: "SUBMITTED",
        submittedVersion: 1,
        hasDraft: false,
        noChange: true,
      },
      {
        projectId: "project-phoenix",
        month: "2026-10",
        status: "NOT_STARTED",
      },
    ] as MonthStatusView[];
    contributions.mockReturnValue({ monthStatus: async () => views });
    db.project.findFirst.mockResolvedValue(phoenix);
    const baseline = await getProjectBaseline("pm1", "project-phoenix");
    expect(baseline.months[0].netChange).toBe(2);
    expect(baseline.earlierMonths).toEqual([
      expect.objectContaining({ month: "2026-11", status: "SUBMITTED" }),
    ]);
  });

  it("lists technologies and flags use on the named project", async () => {
    db.baselineGroup.findMany.mockResolvedValue([{ technologyId: "tech-java" }]);
    db.technology.findMany.mockResolvedValue([
      {
        id: "tech-java",
        name: "Java",
        skillSuggestions: [{ skill: "Spring Boot" }],
      },
    ]);
    const rows = await listTechnologies("pm1", "project-phoenix");
    expect(rows[0].usedOnProject).toBe(true);
  });

  it("maps a database failure to catalog unavailable", async () => {
    access.getAccessContext.mockResolvedValue(pmContext("PROJECT_MANAGER"));
    db.projectOwnership.findMany.mockRejectedValue(new Error("db down"));
    await expect(listVisibleProjects("pm1")).rejects.toBeInstanceOf(CatalogUnavailableError);
  });
});