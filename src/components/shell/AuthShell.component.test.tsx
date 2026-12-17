import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthShell } from "./AuthShell";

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

describe("AuthShell", () => {
  it("renders brand", () => {
    render(
      <AuthShell>
        <form>Login</form>
      </AuthShell>,
    );
    expect(screen.getByTestId("shell-brand")).toHaveTextContent("Productivity Assistant");
  });

  it("renders children in main", () => {
    render(
      <AuthShell>
        <p>Form body</p>
      </AuthShell>,
    );
    expect(screen.getByTestId("shell-main")).toHaveTextContent("Form body");
  });

  it("includes skip link", () => {
    render(
      <AuthShell>
        x
      </AuthShell>,
    );
    expect(screen.getByTestId("shell-skip-link")).toBeInTheDocument();
  });

  it("does not render primary nav", () => {
    render(
      <AuthShell>
        x
      </AuthShell>,
    );
    expect(screen.queryByTestId("shell-nav")).not.toBeInTheDocument();
  });

  it("does not render sign out", () => {
    render(
      <AuthShell>
        x
      </AuthShell>,
    );
    expect(screen.queryByTestId("shell-sign-out")).not.toBeInTheDocument();
  });

  it("exposes shell-auth container", () => {
    render(
      <AuthShell>
        x
      </AuthShell>,
    );
    expect(screen.getByTestId("shell-auth")).toBeInTheDocument();
  });
});
