import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ProjectsScreen } from "@/components/forecaster/ProjectsScreen";
import { ProjectBaselineScreen } from "@/components/forecaster/ProjectBaselineScreen";
import type { AccessContext } from "@/lib/forecaster/types";

vi.mock("next/link", () => ({
  default: ({ children, href, ...rest }: { children: React.ReactNode; href: string; [key: string]: unknown }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

function context(persona: AccessContext["persona"]): AccessContext {
  return {
    user: {
      id: "u1",
      email: "user@example.com",
      displayName: persona === "MANAGEMENT" ? "Sahil Thukral" : "Pallav Jain",
      role: persona === "SYSTEM_ADMIN" ? "pilot_admin" : "employee",
    },
    persona,
    homePath: "/projects",
    links: [],
    forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
  };
}

const phoenixSummary = {
  id: "project-phoenix",
  name: "Phoenix",
  account: "Enterprise Platform",
  owner: { userId: "pm1", displayName: "Pallav Jain" },
  baselineByRole: { TL: 2, DEV: 12, QA: 1, BA: 0, SM: 0 },
  technologies: ["Java", "React"],
  months: [
    { month: "2027-01", status: "SUBMITTED", submittedVersion: 1, hasDraft: false, noChange: false },
    { month: "2027-02", status: "NOT_STARTED" },
    { month: "2027-03", status: "NOT_STARTED" },
  ],
  updatedAt: "2026-12-20T10:00:00.000Z",
  canEditForecasts: true,
};

describe("projects screens", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("shows the Project Manager project list", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ projects: [phoenixSummary] }), { status: 200 })),
    );
    render(<ProjectsScreen access={context("PROJECT_MANAGER")} />);
    await waitFor(() => expect(screen.getByTestId("project-row-project-phoenix")).toBeInTheDocument());
    expect(screen.getByText(/Only projects you own/)).toBeInTheDocument();
    expect(screen.getByText("Submitted v1")).toBeInTheDocument();
  });

  it("shows a read-only Management list", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ projects: [phoenixSummary] }), { status: 200 })),
    );
    render(<ProjectsScreen access={context("MANAGEMENT")} />);
    await waitFor(() => expect(screen.getByText("Phoenix")).toBeInTheDocument());
    expect(screen.getByText(/This list is read-only/)).toBeInTheDocument();
  });

  it("shows an empty list for a Project Manager who owns no project", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ projects: [] }), { status: 200 })),
    );
    render(<ProjectsScreen access={context("PROJECT_MANAGER")} />);
    await waitFor(() => expect(screen.getByText(/do not own any projects/i)).toBeInTheDocument());
  });

  it("offers retry after a failed projects load", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ projects: [phoenixSummary] }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ProjectsScreen access={context("PROJECT_MANAGER")} />);
    await waitFor(() => expect(screen.getByText(/could not be loaded/i)).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("forecaster-retry"));
    await waitFor(() => expect(screen.getByText("Phoenix")).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("shows baseline roles and an earlier month", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            ...phoenixSummary,
            baseline: [
              {
                technologyId: "tech-java",
                technology: "Java",
                skills: ["Spring Boot"],
                headcount: { TL: 1, DEV: 2, QA: 0, BA: 0, SM: 0 },
              },
            ],
            earlierMonths: [
              { month: "2026-11", status: "SUBMITTED", submittedVersion: 1, hasDraft: false, noChange: true },
            ],
          }),
          { status: 200 },
        ),
      ),
    );
    render(<ProjectBaselineScreen access={context("PROJECT_MANAGER")} projectId="project-phoenix" />);
    await waitFor(() => expect(screen.getByTestId("baseline-role-tiles")).toBeInTheDocument());
    expect(screen.getByTestId("earlier-months")).toBeInTheDocument();
    expect(screen.getByText("Submitted · no change")).toBeInTheDocument();
    expect(screen.getByTestId("forecast-action")).toHaveAttribute(
      "href",
      "/projects/project-phoenix/forecast/2027-02",
    );
  });
});