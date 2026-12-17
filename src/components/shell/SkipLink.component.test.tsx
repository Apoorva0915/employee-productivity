import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { SkipLink } from "./SkipLink";

describe("SkipLink", () => {
  it("renders with data-testid", () => {
    render(<SkipLink />);
    expect(screen.getByTestId("shell-skip-link")).toBeInTheDocument();
  });

  it("targets main-content by default", () => {
    render(<SkipLink />);
    expect(screen.getByTestId("shell-skip-link")).toHaveAttribute("href", "#main-content");
  });

  it("allows a custom target id", () => {
    render(<SkipLink targetId="other" />);
    expect(screen.getByTestId("shell-skip-link")).toHaveAttribute("href", "#other");
  });

  it("has accessible skip text", () => {
    render(<SkipLink />);
    expect(screen.getByTestId("shell-skip-link")).toHaveTextContent("Skip to content");
  });

  it("is an anchor element", () => {
    render(<SkipLink />);
    expect(screen.getByTestId("shell-skip-link").tagName).toBe("A");
  });
});
