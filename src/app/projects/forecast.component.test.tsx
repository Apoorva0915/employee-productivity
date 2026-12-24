import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ForecastMonthScreen } from "@/components/forecaster/ForecastMonthScreen";
import type { AccessContext, ForecastMonth } from "@/lib/forecaster/types";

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

const baseMonth: ForecastMonth = {
  projectId: "project-phoenix",
  month: "2027-02",
  status: "DRAFT_ONLY",
  editable: true,
  revision: 0,
  version: 1,
  versionStatus: "DRAFT",
  note: "Keep, commas \"and\" newlines",
  rows: [
    {
      id: "row-1",
      role: "DEV",
      technologyId: "tech-java",
      skills: "Spring Boot",
      change: 1,
      probability: 80,
      reason: "NEW_PROJECT",
    },
  ],
  roleTotals: [{ role: "DEV", current: 5, change: 1, after: 6 }],
};

describe("forecast month screen", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("shows the editor view for a Project Manager", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("/technologies")) {
          return new Response(JSON.stringify({ technologies: [{ id: "tech-java", name: "Java", skillSuggestions: [] }] }), {
            status: 200,
          });
        }
        return new Response(JSON.stringify(baseMonth), { status: 200 });
      }),
    );
    render(<ForecastMonthScreen access={context("PROJECT_MANAGER")} projectId="project-phoenix" month="2027-02" />);
    await waitFor(() => expect(screen.getByTestId("forecast-month-screen")).toBeInTheDocument());
    expect(screen.getByTestId("forecast-add-section")).toBeInTheDocument();
    expect(screen.queryByTestId("forecast-note-display")).toBeNull();
  });

  it("shows Management a read-only month", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("/technologies")) {
          return new Response(JSON.stringify({ technologies: [{ id: "tech-java", name: "Java", skillSuggestions: [] }] }), {
            status: 200,
          });
        }
        return new Response(JSON.stringify({ ...baseMonth, editable: false }), { status: 200 });
      }),
    );
    render(<ForecastMonthScreen access={context("MANAGEMENT")} projectId="project-phoenix" month="2027-02" />);
    await waitFor(() => expect(screen.getByTestId("forecast-note-display")).toHaveTextContent(baseMonth.note));
    expect(screen.queryByTestId("forecast-add-section")).toBeNull();
  });

  it("shows an empty month without treating it as an error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({ ...baseMonth, rows: [], status: "NOT_STARTED", roleTotals: baseMonth.roleTotals.map((t) => ({ ...t, change: 0 })) }),
          { status: 200 },
        ),
      ),
    );
    render(<ForecastMonthScreen access={context("PROJECT_MANAGER")} projectId="project-phoenix" month="2027-02" />);
    await waitFor(() => expect(screen.getByText("No people have been added.")).toBeInTheDocument());
  });

  it("shows a failed load with Retry", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 503 })));
    render(<ForecastMonthScreen access={context("PROJECT_MANAGER")} projectId="project-phoenix" month="2027-02" />);
    await waitFor(() => expect(screen.getByText("This forecast could not be loaded.")).toBeInTheDocument());
    expect(screen.getByTestId("forecaster-retry")).toBeInTheDocument();
  });

  it("saves an in-place edit of a draft row", async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (typeof url === "string" && url.includes("/technologies")) {
        return new Response(JSON.stringify({ technologies: [{ id: "tech-java", name: "Java", skillSuggestions: [] }] }), {
          status: 200,
        });
      }
      if (init?.method === "PUT") {
        return new Response(
          JSON.stringify({
            ...baseMonth,
            revision: 1,
            rows: [{ ...baseMonth.rows[0], probability: 90 }],
          }),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify(baseMonth), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<ForecastMonthScreen access={context("PROJECT_MANAGER")} projectId="project-phoenix" month="2027-02" />);
    await waitFor(() => expect(screen.getByTestId("forecast-row-edit-row-1")).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("forecast-row-edit-row-1"));
    fireEvent.change(screen.getByTestId("forecast-add-probability"), { target: { value: "90" } });
    fireEvent.click(screen.getByTestId("forecast-add-row"));
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/forecaster/projects/project-phoenix/forecast/2027-02/rows/row-1",
        expect.objectContaining({ method: "PUT" }),
      ),
    );
    await waitFor(() => expect(screen.getByText("90%")).toBeInTheDocument());
  });

  it("asks for removal confirmation that names the row", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("/technologies")) {
          return new Response(JSON.stringify({ technologies: [{ id: "tech-java", name: "Java", skillSuggestions: [] }] }), {
            status: 200,
          });
        }
        return new Response(JSON.stringify(baseMonth), { status: 200 });
      }),
    );
    render(<ForecastMonthScreen access={context("PROJECT_MANAGER")} projectId="project-phoenix" month="2027-02" />);
    await waitFor(() => expect(screen.getByTestId("forecast-row-remove-row-1")).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("forecast-row-remove-row-1"));
    await waitFor(() => expect(screen.getByRole("dialog")).toHaveTextContent(/Developer change \+1/));
  });

  it("suggests baseline and seeded skills for the chosen technology", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("/technologies")) {
          return new Response(
            JSON.stringify({
              technologies: [{ id: "tech-java", name: "Java", skillSuggestions: ["JUnit", "Hibernate"] }],
            }),
            { status: 200 },
          );
        }
        if (url.includes("/forecast/")) {
          return new Response(JSON.stringify(baseMonth), { status: 200 });
        }
        return new Response(
          JSON.stringify({ baseline: [{ technologyId: "tech-java", skills: ["Spring Boot", "Hibernate"] }] }),
          { status: 200 },
        );
      }),
    );
    render(<ForecastMonthScreen access={context("PROJECT_MANAGER")} projectId="project-phoenix" month="2027-02" />);
    await waitFor(() => expect(screen.getByTestId("forecast-add-technology")).toBeInTheDocument());
    fireEvent.change(screen.getByTestId("forecast-add-technology"), { target: { value: "tech-java" } });
    await waitFor(() => {
      const values = Array.from(screen.getByTestId("forecast-skill-suggestions").querySelectorAll("option")).map(
        (option) => option.getAttribute("value"),
      );
      expect(values).toEqual(["Spring Boot", "Hibernate", "JUnit"]);
    });
  });

  it("shows the note unchanged", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ ...baseMonth, editable: false }), { status: 200 })),
    );
    render(<ForecastMonthScreen access={context("MANAGEMENT")} projectId="project-phoenix" month="2027-02" />);
    await waitFor(() =>
      expect(screen.getByTestId("forecast-note-display")).toHaveTextContent('Keep, commas "and" newlines'),
    );
  });
});