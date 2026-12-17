import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ReminderBanner } from "@/components/ReminderBanner";

describe("ReminderBanner frontend", () => {
  it("is visible when pending/overdue items are present", () => {
    render(
      <ReminderBanner
        items={[
          { taskId: "t1", title: "Overdue item", overdue: true },
          { taskId: "t2", title: "Pending item", overdue: false },
        ]}
      />,
    );
    expect(screen.getByTestId("reminder-banner")).toBeInTheDocument();
    expect(screen.getByTestId("reminder-banner")).toHaveTextContent("2 pending");
    expect(screen.getByTestId("reminder-banner")).toHaveTextContent("1 overdue");
  });
});
