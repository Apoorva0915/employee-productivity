import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ReportScreen } from "@/components/forecaster/ReportScreen";
import type { AccessContext, OrgReport } from "@/lib/forecaster/types";

function access(): AccessContext {
  return {
    user: { id: "mgmt1", email: "mgmt@example.com", displayName: "Mgmt", role: "employee" },
    persona: "MANAGEMENT",
    homePath: "/report",
    links: [],
    forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
  };
}

const report: OrgReport = {
  view: "MONTHLY",
  filters: { month: "2027-01" },
  totals: { additions: 2, deletions: -1, net: 1 },
  signal: { REDEPLOY: 0, RESKILL: 0, HIRE: 0, UNCLASSIFIED: 2 },
  byRole: [
    { role: "DEV", additions: 2, deletions: -1, net: 1 },
    { role: "TL", additions: 0, deletions: 0, net: 0 },
    { role: "QA", additions: 0, deletions: 0, net: 0 },
    { role: "BA", additions: 0, deletions: 0, net: 0 },
    { role: "SM", additions: 0, deletions: 0, net: 0 },
  ],
  byTechnology: [
    {
      technologyId: "tech-java",
      technology: "Java",
      skills: "Spring",
      additions: 2,
      deletions: -1,
      net: 1,
    },
  ],
  monthByMonth: [
    { month: "2027-01", additions: 2, deletions: -1, net: 1 },
    { month: "2027-02", additions: 0, deletions: 0, net: 0 },
    { month: "2027-03", additions: 0, deletions: 0, net: 0 },
  ],
  lines: [
    {
      month: "2027-01",
      projectId: "project-phoenix",
      projectName: "Phoenix",
      role: "DEV",
      technologyId: "tech-java",
      technology: "Java",
      skills: "=Spring, core",
      change: 2,
      probability: 80,
      reason: "NEW_PROJECT",
    },
  ],
};

describe("ReportScreen", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  function stubFetch(reportBody: OrgReport | null, status = 200) {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo) => {
        const url = String(input);
        if (url.includes("/technologies")) {
          return new Response(JSON.stringify({ technologies: [{ id: "tech-java", name: "Java" }] }), { status: 200 });
        }
        if (url.includes("/projects") && !url.includes("/forecast")) {
          return new Response(JSON.stringify({ projects: [{ id: "project-phoenix", name: "Phoenix" }] }), {
            status: 200,
          });
        }
        if (url.includes("report.csv")) {
          return new Response("csv", { status: 200 });
        }
        if (url.includes("/report")) {
          return new Response(JSON.stringify(reportBody), { status });
        }
        return new Response("{}", { status: 404 });
      }),
    );
  }

  it("shows report figures and skills unchanged", async () => {
    stubFetch(report);
    render(<ReportScreen access={access()} />);
    await waitFor(() => expect(screen.getByTestId("report-data")).toBeInTheDocument());
    expect(screen.getByText(/Additions 2/)).toBeInTheDocument();
    expect(screen.getByText("=Spring, core")).toBeInTheDocument();
  });

  it("shows the empty state when no lines match", async () => {
    stubFetch({ ...report, lines: [] });
    render(<ReportScreen access={access()} />);
    await waitFor(() =>
      expect(screen.getByText("There is no submitted data for this selection.")).toBeInTheDocument(),
    );
  });

  it("offers retry after a failed report load", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo) => {
      const url = String(input);
      if (url.includes("/technologies") || url.includes("/api/forecaster/projects")) {
        return new Response(JSON.stringify({ technologies: [], projects: [] }), { status: 200 });
      }
      if (String(input).includes("/report") && !String(input).includes(".csv")) {
        if (fetchMock.mock.calls.filter((call) => String(call[0]).includes("/report")).length < 2) {
          return new Response("", { status: 503 });
        }
        return new Response(JSON.stringify(report), { status: 200 });
      }
      return new Response("{}", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<ReportScreen access={access()} />);
    await waitFor(() => expect(screen.getByText(/could not be loaded/i)).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("forecaster-retry"));
    await waitFor(() => expect(screen.getByTestId("report-data")).toBeInTheDocument());
  });

  it("clears filters back to Monthly and the first month", async () => {
    stubFetch(report);
    render(<ReportScreen access={access()} />);
    await waitFor(() => expect(screen.getByTestId("report-view")).toBeInTheDocument());
    fireEvent.change(screen.getByTestId("report-view"), { target: { value: "CONSOLIDATED" } });
    fireEvent.change(screen.getByTestId("report-role"), { target: { value: "DEV" } });
    fireEvent.click(screen.getByTestId("report-clear-filters"));
    expect(screen.getByTestId("report-view")).toHaveValue("MONTHLY");
    expect(screen.getByTestId("report-month")).toHaveValue("2027-01");
    expect(screen.getByTestId("report-role")).toHaveValue("");
  });

  it("exports CSV using the current filters", async () => {
    stubFetch(report);
    vi.stubGlobal("URL", {
      createObjectURL: vi.fn(() => "blob:report"),
      revokeObjectURL: vi.fn(),
    });
    const anchorClick = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    render(<ReportScreen access={access()} />);
    await waitFor(() => expect(screen.getByTestId("report-export-csv")).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("report-export-csv"));
    await waitFor(() => expect(anchorClick).toHaveBeenCalled());
    anchorClick.mockRestore();
  });
});