import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PrimaryNav } from "./PrimaryNav";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...rest
  }: {
    children: React.ReactNode;
    href: string;
    [key: string]: unknown;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe("PrimaryNav", () => {
  it("renders primary links", () => {
    render(<PrimaryNav />);
    const nav = screen.getByTestId("shell-nav");
    expect(nav).toBeInTheDocument();
    expect(nav).toHaveTextContent("Tasks");
    expect(nav).toHaveTextContent("Daily summary");
    expect(nav).toHaveTextContent("Weekly summary");
  });

  it("omits Admin when showAdminNav is false", () => {
    render(<PrimaryNav showAdminNav={false} />);
    expect(screen.queryByTestId("shell-nav-admin")).not.toBeInTheDocument();
  });

  it("shows Admin when showAdminNav is true", () => {
    render(<PrimaryNav showAdminNav />);
    expect(screen.getByTestId("shell-nav-admin")).toHaveTextContent("Admin");
  });

  it("sets aria-current on active tasks link", () => {
    render(<PrimaryNav activeNav="tasks" />);
    const tasks = screen.getByRole("link", { name: "Tasks" });
    expect(tasks).toHaveAttribute("aria-current", "page");
  });

  it("does not set aria-current on inactive links", () => {
    render(<PrimaryNav activeNav="tasks" />);
    const daily = screen.getByRole("link", { name: "Daily summary" });
    expect(daily).not.toHaveAttribute("aria-current");
  });

  it("marks admin as current when active", () => {
    render(<PrimaryNav showAdminNav activeNav="admin" />);
    expect(screen.getByTestId("shell-nav-admin")).toHaveAttribute("aria-current", "page");
  });
});
