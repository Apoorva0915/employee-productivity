import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireSessionMock, access, projects, forecast } = vi.hoisted(() => ({
  requireSessionMock: vi.fn(),
  access: { authorizePage: vi.fn() },
  projects: { listActiveProjects: vi.fn(), listTechnologies: vi.fn() },
  forecast: { listMonthStatuses: vi.fn(), listLatestSubmitted: vi.fn() },
}));

vi.mock("@/lib/api/auth", () => ({
  requireSession: (...args: unknown[]) => requireSessionMock(...args),
}));
vi.mock("@/lib/logger", () => ({ log: vi.fn() }));
vi.mock("@/lib/forecaster/access", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/forecaster/access")>();
  return {
    ...actual,
    authorizePage: (...args: unknown[]) => access.authorizePage(...args),
  };
});
vi.mock("@/lib/forecaster/register-contributions", () => ({
  registerContributions: () => undefined,
}));
vi.mock("@/lib/forecaster/projects", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/forecaster/projects")>();
  return {
    ...actual,
    listActiveProjects: (...args: unknown[]) => projects.listActiveProjects(...args),
    listTechnologies: (...args: unknown[]) => projects.listTechnologies(...args),
  };
});
vi.mock("@/lib/forecaster/forecast", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/forecaster/forecast")>();
  return {
    ...actual,
    listMonthStatuses: (...args: unknown[]) => forecast.listMonthStatuses(...args),
    listLatestSubmitted: (...args: unknown[]) => forecast.listLatestSubmitted(...args),
  };
});

import { GET as getTracker } from "./tracker/route";
import { GET as getReport } from "./report/route";
import { GET as getReportCsv } from "./report.csv/route";
import { navigationCountProvider } from "@/lib/forecaster/report";
import {
  registerMatcher,
  registerNavigationCountProvider,
  resetContributionsForTests,
} from "@/lib/forecaster/registry";
import type { SubmittedForecast } from "@/lib/forecaster/types";

const windowMonths = ["2027-01", "2027-02", "2027-03"] as const;

function buildFixture() {
  const catalogProjects = Array.from({ length: 50 }, (_, index) => ({
    id: `project-${index + 1}`,
    name: `Project ${index + 1}`,
  }));
  const statuses = catalogProjects.flatMap((project) =>
    windowMonths.map((month) => ({
      projectId: project.id,
      month,
      status: "SUBMITTED" as const,
      submittedVersion: 1,
      hasDraft: false,
      noChange: false,
    })),
  );
  const submitted = catalogProjects.flatMap((project) =>
    windowMonths.map((month) => ({
      projectId: project.id,
      month,
      version: 1,
      status: "FINAL" as const,
      note: "",
      rows: Array.from({ length: 10 }, (_, rowIndex) => ({
        id: `${project.id}-${month}-${rowIndex}`,
        role: "DEV" as const,
        technologyId: "tech-java",
        skills: "",
        change: 1,
        probability: 80,
        reason: "NEW_PROJECT" as const,
      })),
    })),
  );
  return { catalogProjects, statuses, submitted };
}

function p95(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[18]!;
}

async function measure(route: () => Promise<Response>, times = 20): Promise<number[]> {
  const elapsed: number[] = [];
  for (let index = 0; index < times; index += 1) {
    const started = Date.now();
    const res = await route();
    if (res.status !== 200) throw new Error(`Expected 200, received ${res.status}`);
    elapsed.push(Date.now() - started);
  }
  return elapsed;
}

describe("report route latency", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetContributionsForTests();
    const fixture = buildFixture();
    requireSessionMock.mockResolvedValue({
      user: { userId: "mgmt1", email: "mgmt@example.com", role: "employee" },
    });
    registerNavigationCountProvider(navigationCountProvider);
    access.authorizePage.mockImplementation(async () => {
      const counted = await navigationCountProvider("mgmt1");
      return {
        ok: true,
        context: {
          user: { id: "mgmt1", email: "mgmt@example.com", displayName: "Mgmt", role: "employee" },
          persona: "MANAGEMENT",
          homePath: "/report",
          links: [{ id: "tracker", label: "Submission tracker", href: "/tracker", count: counted.count }],
          forecastWindow: { timeZone: "Asia/Kolkata", months: [...windowMonths] },
        },
      };
    });
    projects.listActiveProjects.mockResolvedValue(fixture.catalogProjects);
    projects.listTechnologies.mockResolvedValue([{ id: "tech-java", name: "Java", skillSuggestions: [] }]);
    forecast.listMonthStatuses.mockResolvedValue(fixture.statuses);
    forecast.listLatestSubmitted.mockResolvedValue(fixture.submitted);
    registerMatcher(async (rows: SubmittedForecast[]) => ({
      pairs: rows.flatMap((forecastRow) =>
        forecastRow.rows
          .filter((row) => row.change > 0)
          .map((row) => ({
            demand: {
              month: forecastRow.month,
              projectId: forecastRow.projectId,
              role: row.role,
              technologyId: row.technologyId,
              skills: row.skills,
            },
            label: "UNCLASSIFIED" as const,
            quantity: row.change,
          })),
      ),
      leftoverReleases: [],
    }));
  });

  it("keeps tracker, report, and CSV p95 under 2000 ms", async () => {
    const trackerP95 = p95(await measure(() => getTracker()));
    const reportP95 = p95(
      await measure(() => getReport(new NextRequest("http://localhost/api/forecaster/report"))),
    );
    const csvP95 = p95(
      await measure(() => getReportCsv(new NextRequest("http://localhost/api/forecaster/report.csv"))),
    );
    expect(trackerP95).toBeLessThan(2000);
    expect(reportP95).toBeLessThan(2000);
    expect(csvP95).toBeLessThan(2000);
  });
});