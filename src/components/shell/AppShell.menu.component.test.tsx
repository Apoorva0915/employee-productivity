import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AppShell } from "./AppShell";
import type { ShellForecasterAccess } from "./types";

vi.mock("next/link", () => ({
  default: ({ children, href, ...rest }: { children: React.ReactNode; href: string; [key: string]: unknown }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const admin: ShellForecasterAccess = {
  user: { email: "admin@example.com", displayName: "Anita Desai" },
  persona: "SYSTEM_ADMIN",
  homePath: "/users",
  links: [{ id: "tracker", label: "Submission tracker", href: "/tracker", count: 0 }],
  forecastWindow: { months: ["2027-01", "2027-02", "2027-03"] },
};

describe("AppShell layout and menu", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("starts with a non-focusable wrapper so navigation does not focus the skip link", () => {
    const { container } = render(<AppShell onSignOut={vi.fn()}>x</AppShell>);
    const first = container.firstElementChild as HTMLElement;
    expect(first).not.toBe(screen.getByTestId("shell-skip-link"));
    first.focus();
    expect(document.activeElement).toBe(document.body);
  });

  it("keeps the menu out of the header and renders each menu once", () => {
    render(
      <AppShell onSignOut={vi.fn()} forecasterAccess={admin}>
        x
      </AppShell>,
    );
    const header = screen.getByTestId("shell-header");
    expect(header).not.toContainElement(screen.getByTestId("shell-nav"));
    expect(header).not.toContainElement(screen.getByTestId("forecaster-nav"));
    expect(header).toHaveTextContent("Jan 2027 – Mar 2027");
  });

  it("shows Admin to a System Admin on every page", () => {
    render(
      <AppShell activeNav="tasks" onSignOut={vi.fn()} forecasterAccess={admin}>
        x
      </AppShell>,
    );
    expect(screen.getByTestId("shell-nav-admin")).toBeInTheDocument();
  });

  it("opens the menu, closes it with Escape, and returns focus to the button", () => {
    render(<AppShell onSignOut={vi.fn()}>x</AppShell>);
    const open = screen.getByTestId("shell-menu-open");
    expect(open).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(open);
    expect(open).toHaveAttribute("aria-expanded", "true");
    expect(document.activeElement).toBe(screen.getByTestId("shell-brand"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(open).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(open);
  });

  it("closes the menu when a link is chosen", () => {
    render(<AppShell onSignOut={vi.fn()}>x</AppShell>);
    const open = screen.getByTestId("shell-menu-open");
    fireEvent.click(open);
    const link = screen.getByRole("link", { name: "Daily summary" });
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(open).toHaveAttribute("aria-expanded", "false");
  });
});
