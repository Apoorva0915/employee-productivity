import { beforeEach, describe, expect, it, vi } from "vitest";

const { projects, forecast, contributions } = vi.hoisted(() => ({
  projects: { listActiveProjects: vi.fn() },
  forecast: { listMonthStatuses: vi.fn(), listLatestSubmitted: vi.fn() },
  contributions: vi.fn(),
}));

vi.mock("./projects", () => ({
  listActiveProjects: (...args: unknown[]) => projects.listActiveProjects(...args),
}));
vi.mock("./forecast", () => ({
  listMonthStatuses: (...args: unknown[]) => forecast.listMonthStatuses(...args),
  listLatestSubmitted: (...args: unknown[]) => forecast.listLatestSubmitted(...args),
}));
vi.mock("./registry", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./registry")>();
  return {
    ...actual,
    contributions: () => contributions(),
  };
});

import {
  buildOrgReport,
  getTracker,
  navigationCountProvider,
  parseReportQuery,
  trackerNavigationCount,
} from "./report";
import { registerMatcher, resetContributionsForTests } from "./registry";
import {
  AccessInputError,
  CatalogUnavailableError,
  type MatcherResult,
  type MonthStatusView,
  type SubmittedForecast,
} from "./types";

const windowMonths = ["2027-01", "2027-02", "2027-03"] as const;
const phoenix = { id: "project-phoenix", name: "Phoenix" };
const second = { id: "project-atlas", name: "Atlas" };
const inactive = { id: "project-inactive", name: "Inactive" };

function status(
  projectId: string,
  month: string,
  patch: Partial<MonthStatusView>,
): MonthStatusView {
  return {
    projectId,
    month,
    status: "NOT_STARTED",
    submittedVersion: null,
    hasDraft: false,
    noChange: false,
    ...patch,
  };
}

describe("reporting service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetContributionsForTests();
    contributions.mockReturnValue({});
    projects.listActiveProjects.mockResolvedValue([phoenix, second]);
  });

  it("shows tracker statuses for each active project and month", async () => {
    forecast.listMonthStatuses.mockResolvedValue([
      status(phoenix.id, "2027-01", {
        status: "SUBMITTED",
        submittedVersion: 2,
        noChange: false,
      }),
      status(phoenix.id, "2027-02", { status: "DRAFT_ONLY", hasDraft: true }),
      status(phoenix.id, "2027-03", { status: "NOT_STARTED" }),
      status(second.id, "2027-01", { status: "SUBMITTED", submittedVersion: 1, noChange: true }),
      status(second.id, "2027-02", { status: "NOT_STARTED" }),
      status(second.id, "2027-03", { status: "NOT_STARTED" }),
    ]);
    const tracker = await getTracker(windowMonths);
    expect(tracker.projects).toHaveLength(2);
    expect(tracker.months[0]).toEqual({ month: "2027-01", notSubmitted: 0, total: 2 });
    expect(tracker.months[1]?.notSubmitted).toBe(2);
    expect(tracker.projects[0]?.months[0]?.submittedVersion).toBe(2);
    expect(tracker.projects[0]?.months[1]?.status).toBe("DRAFT_ONLY");
  });

  it("counts draft-only as not submitted in month summaries", async () => {
    forecast.listMonthStatuses.mockResolvedValue([
      status(phoenix.id, "2027-01", { status: "DRAFT_ONLY", hasDraft: true }),
      status(second.id, "2027-01", { status: "SUBMITTED", submittedVersion: 1, noChange: true }),
      ...windowMonths.flatMap((month) =>
        month === "2027-01"
          ? []
          : [status(phoenix.id, month, { status: "NOT_STARTED" }), status(second.id, month, { status: "NOT_STARTED" })],
      ),
    ]);
    const tracker = await getTracker(windowMonths);
    expect(tracker.months[0]?.notSubmitted).toBe(1);
  });

  it("omits inactive projects from the tracker", async () => {
    projects.listActiveProjects.mockResolvedValue([phoenix]);
    forecast.listMonthStatuses.mockResolvedValue([status(phoenix.id, "2027-01", { status: "NOT_STARTED" })]);
    const tracker = await getTracker(windowMonths);
    expect(tracker.projects.map((row) => row.projectId)).not.toContain(inactive.id);
  });

  it("builds latest-submitted totals and excludes drafts", async () => {
    forecast.listLatestSubmitted.mockResolvedValue([
      {
        projectId: phoenix.id,
        month: "2027-01",
        version: 2,
        status: "FINAL",
        note: "",
        rows: [{ id: "r1", role: "DEV", technologyId: "tech-java", skills: "", change: 2, probability: 80, reason: "NEW_PROJECT" }],
      },
      {
        projectId: inactive.id,
        month: "2027-01",
        version: 1,
        status: "FINAL",
        note: "",
        rows: [{ id: "r2", role: "QA", technologyId: "tech-java", skills: "", change: 1, probability: 80, reason: "NEW_PROJECT" }],
      },
    ]);
    projects.listActiveProjects.mockResolvedValue([phoenix]);
    const report = await buildOrgReport("MONTHLY", {}, windowMonths, {
      technologyNames: new Map([["tech-java", "Java"]]),
    });
    expect(report.totals.additions).toBe(2);
    expect(report.lines).toHaveLength(1);
    expect(report.filters.month).toBe("2027-01");
  });

  it("defaults Monthly view to the first window month", async () => {
    forecast.listLatestSubmitted.mockResolvedValue([]);
    const report = await buildOrgReport("MONTHLY", {}, windowMonths, { technologyNames: new Map() });
    expect(report.filters.month).toBe("2027-01");
  });

  it("applies combined filters to every figure", async () => {
    forecast.listLatestSubmitted.mockResolvedValue([
      {
        projectId: phoenix.id,
        month: "2027-01",
        version: 1,
        status: "FINAL",
        note: "",
        rows: [
          { id: "a", role: "DEV", technologyId: "tech-java", skills: "", change: 2, probability: 80, reason: "NEW_PROJECT" },
          { id: "b", role: "QA", technologyId: "tech-react", skills: "", change: 1, probability: 80, reason: "NEW_PROJECT" },
        ],
      },
      {
        projectId: second.id,
        month: "2027-01",
        version: 1,
        status: "FINAL",
        note: "",
        rows: [
          { id: "c", role: "DEV", technologyId: "tech-java", skills: "", change: 3, probability: 80, reason: "NEW_PROJECT" },
        ],
      },
    ]);
    const report = await buildOrgReport(
      "MONTHLY",
      { month: "2027-01", role: "DEV", technologyId: "tech-java", projectId: phoenix.id },
      windowMonths,
      { technologyNames: new Map([["tech-java", "Java"], ["tech-react", "React"]]) },
    );
    expect(report.totals.additions).toBe(2);
    expect(report.byRole.find((row) => row.role === "DEV")?.additions).toBe(2);
    expect(report.byRole.find((row) => row.role === "QA")?.additions).toBe(0);
    expect(report.lines).toHaveLength(1);
  });

  it("lists all five roles in byRole", async () => {
    forecast.listLatestSubmitted.mockResolvedValue([]);
    const report = await buildOrgReport("CONSOLIDATED", {}, windowMonths, { technologyNames: new Map() });
    expect(report.byRole.map((row) => row.role)).toEqual(["TL", "DEV", "QA", "BA", "SM"]);
  });

  it("counts every filtered addition as Unclassified when the matcher slot is empty", async () => {
    forecast.listLatestSubmitted.mockResolvedValue([
      {
        projectId: phoenix.id,
        month: "2027-01",
        version: 1,
        status: "FINAL",
        note: "",
        rows: [{ id: "r1", role: "DEV", technologyId: "tech-java", skills: "", change: 2, probability: 80, reason: "NEW_PROJECT" }],
      },
    ]);
    projects.listActiveProjects.mockResolvedValue([phoenix]);
    const report = await buildOrgReport("MONTHLY", {}, windowMonths, { technologyNames: new Map() });
    expect(report.signal).toEqual({ REDEPLOY: 0, RESKILL: 0, HIRE: 0, UNCLASSIFIED: 2 });
  });

  it("applies the matcher to the full submitted set before filters", async () => {
    const matcher = vi.fn(async (_submitted: SubmittedForecast[]): Promise<MatcherResult> => ({
      pairs: [
        {
          demand: { month: "2027-01", projectId: phoenix.id, role: "DEV", technologyId: "tech-java", skills: "" },
          label: "HIRE",
          quantity: 2,
        },
        {
          demand: { month: "2027-01", projectId: second.id, role: "DEV", technologyId: "tech-java", skills: "" },
          label: "REDEPLOY",
          quantity: 3,
        },
      ],
      leftoverReleases: [],
    }));
    registerMatcher(matcher);
    contributions.mockReturnValue({ matcher });
    forecast.listLatestSubmitted.mockResolvedValue([
      {
        projectId: phoenix.id,
        month: "2027-01",
        version: 1,
        status: "FINAL",
        note: "",
        rows: [{ id: "r1", role: "DEV", technologyId: "tech-java", skills: "", change: 2, probability: 80, reason: "NEW_PROJECT" }],
      },
      {
        projectId: second.id,
        month: "2027-01",
        version: 1,
        status: "FINAL",
        note: "",
        rows: [{ id: "r2", role: "DEV", technologyId: "tech-java", skills: "", change: 3, probability: 80, reason: "NEW_PROJECT" }],
      },
    ]);
    const report = await buildOrgReport(
      "MONTHLY",
      { projectId: phoenix.id },
      windowMonths,
      { remainingMs: 500, technologyNames: new Map() },
    );
    expect(matcher).toHaveBeenCalledTimes(1);
    expect(matcher.mock.calls[0]?.[0] ?? []).toHaveLength(2);
    expect(report.signal.HIRE).toBe(2);
    expect(report.signal.REDEPLOY).toBe(0);
  });

  it("returns the navigation count for projects missing the first month submission", async () => {
    forecast.listMonthStatuses.mockResolvedValue([
      status(phoenix.id, "2027-01", { status: "SUBMITTED", submittedVersion: 1, noChange: true }),
      status(second.id, "2027-01", { status: "DRAFT_ONLY", hasDraft: true }),
    ]);
    await expect(trackerNavigationCount(windowMonths)).resolves.toBe(1);
    await expect(navigationCountProvider("mgmt")).resolves.toEqual({ linkId: "tracker", count: 1 });
  });

  it("throws when the navigation count cannot be loaded", async () => {
    projects.listActiveProjects.mockRejectedValue(new CatalogUnavailableError());
    await expect(trackerNavigationCount()).rejects.toBeInstanceOf(CatalogUnavailableError);
  });

  it("returns unavailable when a registered matcher misses the remaining deadline", async () => {
    const matcher = vi.fn(() => new Promise<never>(() => undefined));
    registerMatcher(matcher);
    contributions.mockReturnValue({ matcher });
    forecast.listLatestSubmitted.mockResolvedValue([]);
    await expect(
      buildOrgReport("MONTHLY", {}, windowMonths, { remainingMs: 20, technologyNames: new Map() }),
    ).rejects.toThrow(/unavailable|deadline/i);
  });

  it("rejects invalid report query values", () => {
    expect(() => parseReportQuery(new URLSearchParams("view=BAD"), windowMonths)).toThrow(AccessInputError);
    expect(() => parseReportQuery(new URLSearchParams("month=2026-12"), windowMonths)).toThrow(AccessInputError);
    expect(() => parseReportQuery(new URLSearchParams("role=UX"), windowMonths)).toThrow(AccessInputError);
  });
});