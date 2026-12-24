import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AdvisorScreen } from "@/components/forecaster/AdvisorScreen";
import type { AccessContext, AdvisorRunView, MatcherResult } from "@/lib/forecaster/types";

function access(): AccessContext {
  return {
    user: { id: "mgmt1", email: "mgmt@example.com", displayName: "Mgmt", role: "employee" },
    persona: "MANAGEMENT",
    homePath: "/advisor",
    links: [],
    forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
  };
}

const matcher: MatcherResult = {
  pairs: [
    {
      demand: {
        month: "2027-01",
        projectId: "project-phoenix",
        role: "DEV",
        technologyId: "tech-java",
        skills: "=Spring, core",
      },
      label: "HIRE",
      quantity: 2,
      source: {
        month: "2027-01",
        projectId: "project-phoenix",
        role: "DEV",
        technologyId: "tech-dotnet",
        skills: "",
      },
      effortDays: 14,
      difficulty: "Medium",
    },
  ],
  leftoverReleases: [
    {
      month: "2027-02",
      projectId: "project-other",
      role: "QA",
      technologyId: "tech-java",
      skills: "JUnit",
      quantity: 1,
    },
  ],
};

const pendingRun: AdvisorRunView = {
  id: "run-1",
  at: "2026-12-23T10:00:00.000Z",
  model: "gemini-test",
  label: "AI-generated · review before use",
  status: "PENDING_REVIEW",
  draft: {
    summary: "Favor reskilling for Java demand.",
    recommendations: ["Start cohort training"],
    trainingOutline: ["Week 1: Spring basics"],
  },
  edited: false,
};

describe("AdvisorScreen", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  function stubFetch(handlers: {
    matcher?: MatcherResult | null;
    matcherStatus?: number;
    advisorRun?: AdvisorRunView | null;
    advisorStatus?: number;
    decisionStatus?: number;
    decisionDetail?: string;
  }) {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/api/forecaster/matcher")) {
          if (handlers.matcherStatus && handlers.matcherStatus !== 200) {
            return new Response("", { status: handlers.matcherStatus });
          }
          return new Response(JSON.stringify(handlers.matcher ?? matcher), { status: 200 });
        }
        if (url.includes("/api/forecaster/advisor/runs/") && url.includes("/decision")) {
          if (handlers.decisionStatus && handlers.decisionStatus !== 200) {
            return new Response(JSON.stringify({ detail: handlers.decisionDetail ?? "error" }), {
              status: handlers.decisionStatus,
              headers: { "Content-Type": "application/json" },
            });
          }
          return new Response(JSON.stringify({ ...pendingRun, status: "ACCEPTED" }), { status: 200 });
        }
        if (url.includes("/api/forecaster/advisor/runs")) {
          if (handlers.advisorStatus === 429) {
            return new Response(
              JSON.stringify({ detail: "You can start 5 advisor runs in 10 minutes. Try again later." }),
              { status: 429, headers: { "Content-Type": "application/json" } },
            );
          }
          if (handlers.advisorStatus && handlers.advisorStatus !== 200) {
            return new Response("", { status: handlers.advisorStatus });
          }
          return new Response(JSON.stringify(handlers.advisorRun ?? pendingRun), { status: 200 });
        }
        return new Response("{}", { status: 404 });
      }),
    );
  }

  it("shows loading then matcher figures and leftover releases", async () => {
    stubFetch({});
    render(<AdvisorScreen access={access()} />);
    expect(screen.getByText("Loading matcher…")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId("advisor-matcher-data")).toBeInTheDocument());
    expect(screen.getByTestId("advisor-leftovers")).toBeInTheDocument();
    expect(screen.getByText("=Spring, core")).toBeInTheDocument();
    expect(screen.getByText(/14d/)).toBeInTheDocument();
  });

  it("shows empty state when matcher has no rows", async () => {
    stubFetch({ matcher: { pairs: [], leftoverReleases: [] } });
    render(<AdvisorScreen access={access()} />);
    await waitFor(() => expect(screen.getByTestId("advisor-empty")).toBeInTheDocument());
    expect(screen.getByText("There is no submitted data.")).toBeInTheDocument();
  });

  it("offers retry after a failed matcher load", async () => {
    let matcherCalls = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo) => {
        if (String(input).includes("/api/forecaster/matcher")) {
          matcherCalls += 1;
          if (matcherCalls === 1) return new Response("", { status: 503 });
          return new Response(JSON.stringify(matcher), { status: 200 });
        }
        return new Response("{}", { status: 404 });
      }),
    );
    render(<AdvisorScreen access={access()} />);
    await waitFor(() => expect(screen.getByText(/could not be loaded/i)).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("advisor-matcher-retry"));
    await waitFor(() => expect(screen.getByTestId("advisor-matcher-data")).toBeInTheDocument());
  });

  it("shows drafting state and review actions for a successful draft", async () => {
    stubFetch({});
    render(<AdvisorScreen access={access()} />);
    await waitFor(() => expect(screen.getByTestId("advisor-matcher-data")).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("advisor-draft-recommendation"));
    await waitFor(() => expect(screen.getByTestId("advisor-draft-review")).toBeInTheDocument());
    expect(screen.getByText("AI-generated · review before use")).toBeInTheDocument();
    expect(screen.getByTestId("advisor-accept")).not.toBeDisabled();
  });

  it("disables Accept after editing and supports Accept with edits", async () => {
    stubFetch({});
    render(<AdvisorScreen access={access()} />);
    await waitFor(() => expect(screen.getByTestId("advisor-matcher-data")).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("advisor-draft-recommendation"));
    await waitFor(() => expect(screen.getByTestId("advisor-draft-review")).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("advisor-edit-draft"));
    fireEvent.change(screen.getByTestId("advisor-edit-summary"), {
      target: { value: "Edited summary" },
    });
    fireEvent.change(screen.getByTestId("advisor-edit-recommendations"), {
      target: { value: "Pair Java demand with released .NET staff" },
    });
    fireEvent.change(screen.getByTestId("advisor-edit-training"), {
      target: { value: "Week 1: Java for .NET developers" },
    });
    expect(screen.getByTestId("advisor-accept")).toBeDisabled();
    expect(screen.getByTestId("advisor-accept-edits")).not.toBeDisabled();
  });

  it("shows unavailable draft with matcher still visible and Try again", async () => {
    stubFetch({ advisorStatus: 503 });
    render(<AdvisorScreen access={access()} />);
    await waitFor(() => expect(screen.getByTestId("advisor-matcher-data")).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("advisor-draft-recommendation"));
    await waitFor(() => expect(screen.getByText("The advisor draft is unavailable.")).toBeInTheDocument());
    expect(screen.getByTestId("advisor-draft-retry")).toBeInTheDocument();
    expect(screen.getByTestId("advisor-matcher-data")).toBeInTheDocument();
  });

  it("shows rate-limit copy", async () => {
    stubFetch({ advisorStatus: 429 });
    render(<AdvisorScreen access={access()} />);
    await waitFor(() => expect(screen.getByTestId("advisor-matcher-data")).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("advisor-draft-recommendation"));
    await waitFor(() => expect(screen.getByTestId("advisor-rate-limit")).toBeInTheDocument());
    expect(
      screen.getByText("You can start 5 advisor runs in 10 minutes. Try again later."),
    ).toBeInTheDocument();
  });

  it("shows personal-data refusal on decision", async () => {
    stubFetch({ decisionStatus: 400, decisionDetail: "Edited draft contains personal data" });
    render(<AdvisorScreen access={access()} />);
    await waitFor(() => expect(screen.getByTestId("advisor-matcher-data")).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("advisor-draft-recommendation"));
    await waitFor(() => expect(screen.getByTestId("advisor-draft-review")).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("advisor-accept"));
    await waitFor(() =>
      expect(screen.getByText("Edited draft contains personal data")).toBeInTheDocument(),
    );
  });
});