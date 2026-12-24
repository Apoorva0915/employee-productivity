import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireSessionMock, access, reporting, catalog } = vi.hoisted(() => ({
  requireSessionMock: vi.fn(),
  access: { authorizePage: vi.fn() },
  reporting: {
    getTracker: vi.fn(),
    buildOrgReport: vi.fn(),
    parseReportQuery: vi.fn(),
    logReportTiming: vi.fn(),
  },
  catalog: { listTechnologies: vi.fn() },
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
vi.mock("@/lib/forecaster/report", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/forecaster/report")>();
  return {
    ...actual,
    getTracker: (...args: unknown[]) => reporting.getTracker(...args),
    buildOrgReport: (...args: unknown[]) => reporting.buildOrgReport(...args),
    parseReportQuery: (...args: unknown[]) => reporting.parseReportQuery(...args),
    logReportTiming: (...args: unknown[]) => reporting.logReportTiming(...args),
  };
});
vi.mock("@/lib/forecaster/projects", () => ({
  listTechnologies: (...args: unknown[]) => catalog.listTechnologies(...args),
}));
vi.mock("@/lib/forecaster/report-csv", () => ({
  orgReportToCsv: () => "section,total\nTotals,1\n",
}));

import { GET as getTracker } from "./tracker/route";
import { GET as getReport } from "./report/route";
import { GET as getReportCsv } from "./report.csv/route";
import { AccessInputError, AccessUnavailableError, ReportUnavailableError } from "@/lib/forecaster/types";

const managementContext = {
  user: { id: "mgmt1", email: "mgmt@example.com", displayName: "Mgmt", role: "employee" },
  persona: "MANAGEMENT",
  homePath: "/report",
  links: [],
  forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
};

const emptyReport = {
  view: "MONTHLY",
  filters: { month: "2027-01" },
  totals: { additions: 0, deletions: 0, net: 0 },
  signal: { REDEPLOY: 0, RESKILL: 0, HIRE: 0, UNCLASSIFIED: 0 },
  byRole: [],
  byTechnology: [],
  monthByMonth: [],
  lines: [],
};

function reportReq(query = "") {
  return new NextRequest(`http://localhost/api/forecaster/report${query ? `?${query}` : ""}`);
}

describe("tracker and report API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireSessionMock.mockResolvedValue({
      user: { userId: "mgmt1", email: "mgmt@example.com", role: "employee" },
    });
    access.authorizePage.mockResolvedValue({ ok: true, context: managementContext });
    reporting.getTracker.mockResolvedValue({ months: [], projects: [] });
    reporting.parseReportQuery.mockReturnValue({ view: "MONTHLY", filters: { month: "2027-01" } });
    reporting.buildOrgReport.mockResolvedValue(emptyReport);
    catalog.listTechnologies.mockResolvedValue([{ id: "tech-java", name: "Java", skillSuggestions: [] }]);
  });

  it("returns 401 without a session", async () => {
    requireSessionMock.mockResolvedValue({ response: new Response(null, { status: 401 }) });
    expect((await getTracker()).status).toBe(401);
    expect((await getReport(reportReq())).status).toBe(401);
    expect((await getReportCsv(reportReq())).status).toBe(401);
  });

  it("returns 403 for a Project Manager", async () => {
    access.authorizePage.mockResolvedValue({ ok: false, status: 403, detail: "denied" });
    expect((await getTracker()).status).toBe(403);
    expect((await getReport(reportReq())).status).toBe(403);
    expect((await getReportCsv(reportReq())).status).toBe(403);
  });

  it("returns tracker data for Management", async () => {
    reporting.getTracker.mockResolvedValue({ months: [{ month: "2027-01", notSubmitted: 1, total: 2 }], projects: [] });
    const res = await getTracker();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toMatchObject({ months: [{ notSubmitted: 1 }] });
  });

  it("returns report and CSV for Management", async () => {
    reporting.buildOrgReport.mockResolvedValue({
      ...emptyReport,
      totals: { additions: 1, deletions: 0, net: 1 },
      lines: [{ month: "2027-01", projectId: "p1", role: "DEV", technologyId: "t1", change: 1 }],
    });
    const res = await getReport(reportReq());
    expect(res.status).toBe(200);
    const csv = await getReportCsv(reportReq());
    expect(csv.status).toBe(200);
    expect(await csv.text()).toContain("Totals");
  });

  it("returns 400 for an invalid filter", async () => {
    reporting.parseReportQuery.mockImplementation(() => {
      throw new AccessInputError("month is invalid");
    });
    expect((await getReport(reportReq("month=bad"))).status).toBe(400);
  });

  it("returns 503 when reporting fails", async () => {
    reporting.getTracker.mockRejectedValue(new AccessUnavailableError());
    reporting.buildOrgReport.mockRejectedValue(new ReportUnavailableError());
    expect((await getTracker()).status).toBe(503);
    expect((await getReport(reportReq())).status).toBe(503);
    expect((await getReportCsv(reportReq())).status).toBe(503);
  });

  it("returns CSV when the report is empty", async () => {
    const res = await getReportCsv(reportReq());
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("Totals");
  });

  it("returns 503 when the matcher fails", async () => {
    reporting.buildOrgReport.mockRejectedValue(new ReportUnavailableError("Matcher is unavailable"));
    expect((await getReport(reportReq())).status).toBe(503);
  });

  it("returns tracker data for System Admin", async () => {
    access.authorizePage.mockResolvedValue({
      ok: true,
      context: { ...managementContext, persona: "SYSTEM_ADMIN", homePath: "/users" },
    });
    expect((await getTracker()).status).toBe(200);
    expect((await getReport(reportReq())).status).toBe(200);
  });

  it("returns 503 when the access store is unavailable", async () => {
    access.authorizePage.mockRejectedValue(new AccessUnavailableError());
    expect((await getTracker()).status).toBe(503);
    expect((await getReport(reportReq())).status).toBe(503);
    expect((await getReportCsv(reportReq())).status).toBe(503);
  });

  it("returns 503 when the route exceeds the deadline", async () => {
    const originalNow = Date.now;
    let now = 1_700_000_000_000;
    Date.now = () => now;
    reporting.getTracker.mockImplementation(async () => {
      now += 2_100;
      return { months: [], projects: [] };
    });
  reporting.buildOrgReport.mockImplementation(async () => {
      now += 2_100;
      return emptyReport;
    });
    const tracker = await getTracker();
    const report = await getReport(reportReq());
    const csv = await getReportCsv(reportReq());
    expect(tracker.status).toBe(503);
    expect(report.status).toBe(503);
    expect(csv.status).toBe(503);
    expect(csv.headers.get("content-type")).toContain("application/problem+json");
    await expect(csv.json()).resolves.toMatchObject({ status: 503, title: "Service Unavailable" });
    Date.now = originalNow;
  });
});