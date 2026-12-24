import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AppShell } from "@/components/shell";
import { AuditScreen } from "./AuditScreen";
import { DeniedScreen } from "./DeniedScreen";
import { ForecasterFrame } from "./ForecasterFrame";
import { PlaceholderScreen } from "./PlaceholderScreen";
import { UsersScreen } from "./UsersScreen";
import { ConfirmationDialog, DataTable, FeedbackBanner, StatusChip } from "./shared";
import type { AccessContext } from "@/lib/forecaster/types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/users",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("next/link", () => ({
  default: ({ children, href, ...rest }: { children: React.ReactNode; href: string; [key: string]: unknown }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

function context(persona: AccessContext["persona"], links: AccessContext["links"]): AccessContext {
  return {
    user: {
      id: "u1",
      email: "user@example.com",
      displayName: "Sahil Thukral",
      role: persona === "SYSTEM_ADMIN" ? "pilot_admin" : "employee",
    },
    persona,
    homePath:
      persona === "PROJECT_MANAGER" ? "/projects" : persona === "MANAGEMENT" ? "/report" : persona === "SYSTEM_ADMIN" ? "/users" : "/tasks",
    links,
    forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
  };
}

const admin = context("SYSTEM_ADMIN", [
  { id: "projects", label: "Projects", href: "/projects" },
  { id: "tracker", label: "Submission tracker", href: "/tracker", count: 2 },
  { id: "report", label: "Org report", href: "/report" },
  { id: "advisor", label: "Reskill vs hire advisor", href: "/advisor" },
  { id: "users", label: "Users & roles", href: "/users" },
  { id: "audit", label: "Audit & AI log", href: "/audit" },
]);

function json(body: unknown, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
}

describe("forecaster screens", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("shows forecaster links and the forecast window in the shared header", () => {
    render(
      <AppShell onSignOut={vi.fn()} forecasterAccess={admin}>
        <p>Body</p>
      </AppShell>,
    );
    expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute("href", "/projects");
    expect(screen.getByRole("link", { name: /Submission tracker/ })).toHaveAttribute("href", "/tracker");
    expect(screen.getByLabelText("2 projects not submitted for Jan 2027")).toHaveTextContent("2");
    expect(screen.getByText("System Admin")).toBeInTheDocument();
    expect(screen.getByTestId("shell-brand")).toHaveAttribute("href", "/users");
  });

  it("hides forecaster links for a user with no forecaster persona", () => {
    render(
      <AppShell onSignOut={vi.fn()} forecasterAccess={context("NONE", [])}>
        <p>Body</p>
      </AppShell>,
    );
    expect(screen.queryByTestId("forecaster-nav")).toBeNull();
    expect(screen.getByTestId("shell-brand")).toHaveAttribute("href", "/tasks");
  });

  it("shows the left forecaster menu on a forecaster page", () => {
    render(
      <ForecasterFrame access={admin}>
        <PlaceholderScreen title="Projects" />
      </ForecasterFrame>,
    );
    expect(screen.getByRole("navigation", { name: "Forecaster menu" })).toBeInTheDocument();
    expect(screen.getByText("Projects is not available yet.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Tasks" })).toHaveAttribute("href", "/tasks");
  });

  it.each([
    "Projects",
    "Project baseline",
    "Forecast month",
    "Submission tracker",
    "Org report",
    "Reskill vs hire advisor",
  ])("shows the temporary placeholder for %s", (title) => {
    render(<PlaceholderScreen title={title} />);
    expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    expect(screen.getByText(`${title} is not available yet.`)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Tasks" })).toHaveAttribute("href", "/tasks");
  });

  it("names the persona and the refused page on Access denied", () => {
    render(<DeniedScreen access={context("PROJECT_MANAGER", [])} page="report" />);
    expect(screen.getByText(/Your persona \(Project Manager\) can't open Org report/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to Projects" })).toHaveAttribute("href", "/projects");
  });

  it("shows shared status, confirmation, table, and feedback states", () => {
    const onRetry = vi.fn();
    const onConfirm = vi.fn();
    render(
      <>
        <StatusChip status="SUBMITTED" label="Submitted v1" />
        <FeedbackBanner kind="error" message="Users could not be loaded." onRetry={onRetry} />
        <DataTable columns={[{ key: "name", header: "Name" }]} rows={[]} emptyLabel="Nothing here." />
        <ConfirmationDialog open title="Remove row" body="Remove this row?" confirmLabel="Remove" onConfirm={onConfirm} onCancel={vi.fn()} />
      </>,
    );
    expect(screen.getByText("Submitted v1")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalled();
    expect(screen.getByText("Nothing here.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onConfirm).toHaveBeenCalled();
  });

  it("shows loading, empty, and error states on Users & roles", async () => {
    vi.stubGlobal("fetch", vi.fn(() => json({ users: [] })));
    const { unmount } = render(<UsersScreen />);
    expect(screen.getByText("Loading users…")).toBeInTheDocument();
    expect(await screen.findByText("No users are available.")).toBeInTheDocument();
    unmount();

    vi.stubGlobal("fetch", vi.fn(() => json({ detail: "down" }, 503)));
    render(<UsersScreen />);
    expect(await screen.findByText("Users could not be loaded.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("saves a persona and reports a refused ownership change", async () => {
    const users = [
      {
        id: "pm",
        email: "pm@example.com",
        displayName: "Pallav Jain",
        role: "employee",
        persona: "PROJECT_MANAGER",
        personaFixed: false,
        ownedProjects: [{ id: "p1", name: "Phoenix" }],
        canReassign: false,
      },
      {
        id: "admin",
        email: "admin@example.com",
        displayName: "Forecaster Admin",
        role: "pilot_admin",
        persona: "SYSTEM_ADMIN",
        personaFixed: true,
        ownedProjects: [],
        canReassign: false,
      },
    ];
    const fetchMock = vi.fn((url: string, init?: RequestInit) => {
      if (init?.method === "PUT") {
        return json({ detail: "The projects must be reassigned first" }, 409);
      }
      return json({ users });
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<UsersScreen />);
    expect(await screen.findByText("Pallav Jain")).toBeInTheDocument();
    expect(screen.getByText("System Admin · fixed")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reassign Phoenix" })).toBeDisabled();
    fireEvent.click(screen.getByLabelText("Management"));
    fireEvent.click(screen.getByRole("button", { name: "Save persona" }));
    expect(await screen.findByText("Reassign this Project Manager's projects before changing the persona.")).toBeInTheDocument();
  });

  it("shows audit loading, empty, and error states", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => {
        if (String(url).includes("/api/forecaster/users")) return json({ users: [] });
        return json({ entries: [], page: 1, pageSize: 50, hasMore: false });
      }),
    );
    const { unmount } = render(<AuditScreen />);
    expect(screen.getByText("Loading audit trail…")).toBeInTheDocument();
    expect(await screen.findByText("No audit rows match these filters.")).toBeInTheDocument();
    unmount();

    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => {
        if (String(url).includes("/api/forecaster/users")) return json({ users: [] });
        return json({ detail: "down" }, 503);
      }),
    );
    render(<AuditScreen />);
    expect(await screen.findByText("The audit trail could not be loaded.")).toBeInTheDocument();
  });

  it("shows an audit entry and the AI log tab", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => {
        if (String(url).includes("/api/forecaster/users")) {
          return json({ users: [{ id: "pm", displayName: "Pallav Jain", ownedProjects: [{ id: "p1", name: "Phoenix" }] }] });
        }
        if (String(url).includes("/api/forecaster/ai-log")) {
          return json({
            entries: [
              {
                id: "ai1",
                at: "2026-12-23T08:50:00Z",
                userId: "pm",
                model: "gemini-3.5-flash-lite",
                prompt: "Advise",
                decision: "PENDING_REVIEW",
              },
            ],
            page: 1,
            pageSize: 50,
            hasMore: false,
          });
        }
        return json({
          entries: [
            {
              id: "a1",
              at: "2026-12-22T11:55:00Z",
              actorUserId: "pm",
              action: "SUBMIT",
              projectId: "p1",
              month: "2027-01",
              line: null,
              before: null,
              after: { status: "FINAL" },
            },
          ],
          page: 1,
          pageSize: 50,
          hasMore: false,
        });
      }),
    );
    render(<AuditScreen />);
    expect(await screen.findByText("Submit")).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByText("Pallav Jain").length).toBeGreaterThan(0));
    fireEvent.click(screen.getByRole("tab", { name: "AI log" }));
    expect(await screen.findByText("Pending review")).toBeInTheDocument();
    expect(screen.getByText("gemini-3.5-flash-lite")).toBeInTheDocument();
  });

  it("opens the reassign dialog for another Project Manager", async () => {
    const users = [
      {
        id: "pm1",
        email: "pm1@example.com",
        displayName: "Pallav Jain",
        role: "employee",
        persona: "PROJECT_MANAGER",
        personaFixed: false,
        ownedProjects: [{ id: "p1", name: "Phoenix" }],
        canReassign: true,
      },
      {
        id: "pm2",
        email: "pm2@example.com",
        displayName: "Hari Shankar",
        role: "employee",
        persona: "PROJECT_MANAGER",
        personaFixed: false,
        ownedProjects: [],
        canReassign: true,
      },
    ];
    vi.stubGlobal("fetch", vi.fn(() => json({ users })));
    render(<UsersScreen />);
    fireEvent.click(await screen.findByRole("button", { name: "Reassign Phoenix" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Hari Shankar · Project Manager" })).toBeInTheDocument();
  });
});
