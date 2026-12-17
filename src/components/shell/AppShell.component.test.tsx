import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AppShell } from "./AppShell";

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

describe("AppShell", () => {
  it("renders skip link and main landmark", () => {
    render(
      <AppShell onSignOut={vi.fn()}>
        <p>Body</p>
      </AppShell>,
    );
    expect(screen.getByTestId("shell-skip-link")).toBeInTheDocument();
    expect(screen.getByTestId("shell-main")).toHaveAttribute("id", "main-content");
    expect(screen.getByText("Body")).toBeInTheDocument();
  });

  it("shows brand", () => {
    render(
      <AppShell onSignOut={vi.fn()}>
        x
      </AppShell>,
    );
    expect(screen.getByTestId("shell-brand")).toHaveTextContent("Productivity Assistant");
  });

  it("hides Admin by default", () => {
    render(
      <AppShell onSignOut={vi.fn()}>
        x
      </AppShell>,
    );
    expect(screen.queryByTestId("shell-nav-admin")).not.toBeInTheDocument();
  });

  it("shows Admin when showAdminNav is true", () => {
    render(
      <AppShell showAdminNav onSignOut={vi.fn()}>
        x
      </AppShell>,
    );
    expect(screen.getByTestId("shell-nav-admin")).toBeInTheDocument();
  });

  it("calls onSignOut when Sign out is clicked", () => {
    const onSignOut = vi.fn();
    render(
      <AppShell onSignOut={onSignOut}>
        x
      </AppShell>,
    );
    fireEvent.click(screen.getByTestId("shell-sign-out"));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it("does not render viewing slot when empty", () => {
    render(
      <AppShell onSignOut={vi.fn()}>
        x
      </AppShell>,
    );
    expect(screen.queryByTestId("shell-viewing-slot")).not.toBeInTheDocument();
  });

  it("renders viewing slot children when provided", () => {
    render(
      <AppShell onSignOut={vi.fn()} viewingPicker={<span>Picker</span>}>
        x
      </AppShell>,
    );
    expect(screen.getByTestId("shell-viewing-slot")).toHaveTextContent("Picker");
  });
});
