import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { TrackerScreen } from "@/components/forecaster/TrackerScreen";
import type { AccessContext } from "@/lib/forecaster/types";

vi.mock("next/link", () => ({
  default: ({ children, href, ...rest }: { children: React.ReactNode; href: string; [key: string]: unknown }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

function access(): AccessContext {
  return {
    user: { id: "mgmt1", email: "mgmt@example.com", displayName: "Mgmt", role: "employee" },
    persona: "MANAGEMENT",
    homePath: "/report",
    links: [],
    forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
  };
}

const tracker = {
  months: [
    { month: "2027-01", notSubmitted: 1, total: 2 },
    { month: "2027-02", notSubmitted: 2, total: 2 },
    { month: "2027-03", notSubmitted: 2, total: 2 },
  ],
  projects: [
    {
      projectId: "project-phoenix",
      name: "Phoenix",
      months: [
        { month: "2027-01", status: "SUBMITTED", submittedVersion: 2, noChange: false },
        { month: "2027-02", status: "DRAFT_ONLY", submittedVersion: null, noChange: false },
        { month: "2027-03", status: "NOT_STARTED", submittedVersion: null, noChange: false },
      ],
    },
    {
      projectId: "project-atlas",
      name: "Atlas",
      months: [
        { month: "2027-01", status: "SUBMITTED", submittedVersion: 1, noChange: true },
        { month: "2027-02", status: "NOT_STARTED", submittedVersion: null, noChange: false },
        { month: "2027-03", status: "NOT_STARTED", submittedVersion: null, noChange: false },
      ],
    },
  ],
};

describe("TrackerScreen", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("shows tracker statuses and month counts", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(tracker), { status: 200 })),
    );
    render(<TrackerScreen access={access()} />);
    await waitFor(() => expect(screen.getByTestId("tracker-table")).toBeInTheDocument());
    expect(screen.getByText("Submitted v2")).toBeInTheDocument();
    expect(screen.getByText("Submitted · no change")).toBeInTheDocument();
    expect(screen.getByTestId("tracker-summary-2027-01")).toHaveTextContent("1 of 2 not submitted");
  });

  it("shows the empty state when there are no active projects", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ months: [], projects: [] }), { status: 200 }),
      ),
    );
    render(<TrackerScreen access={access()} />);
    await waitFor(() => expect(screen.getByText("No active projects.")).toBeInTheDocument());
  });

  it("offers retry after a failed tracker load", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(tracker), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<TrackerScreen access={access()} />);
    await waitFor(() => expect(screen.getByText(/could not be loaded/i)).toBeInTheDocument());
    fireEvent.click(screen.getByTestId("forecaster-retry"));
    await waitFor(() => expect(screen.getByTestId("tracker-table")).toBeInTheDocument());
  });

  it("opens the project forecast from View", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(tracker), { status: 200 })),
    );
    render(<TrackerScreen access={access()} />);
    await waitFor(() => expect(screen.getByTestId("tracker-view-project-phoenix")).toBeInTheDocument());
    expect(screen.getByTestId("tracker-view-project-phoenix")).toHaveAttribute(
      "href",
      "/projects/project-phoenix/forecast/2027-01",
    );
  });

  it("shows loading while the tracker is fetched", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => undefined)),
    );
    render(<TrackerScreen access={access()} />);
    expect(screen.getByText("Loading tracker…")).toBeInTheDocument();
  });
});