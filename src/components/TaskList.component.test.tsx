import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { TaskList } from "@/components/TaskList";

describe("TaskList frontend", () => {
  it("renders data-testid rows for tasks", () => {
    render(
      <TaskList
        tasks={[
          {
            id: "abc",
            title: "Created task",
            status: "pending",
            dueDate: "2026-03-20",
          },
        ]}
        onComplete={vi.fn()}
        onDelete={vi.fn()}
        onUpdate={vi.fn()}
      />,
    );
    expect(screen.getByTestId("task-list")).toBeInTheDocument();
    expect(screen.getByTestId("task-title-edit-abc")).toHaveValue("Created task");
  });

  it("shows empty state when there are no tasks", () => {
    render(<TaskList tasks={[]} onComplete={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByTestId("task-list-empty")).toBeInTheDocument();
  });

  it("shows overdue badge when task is overdue", () => {
    render(
      <TaskList
        tasks={[
          {
            id: "late",
            title: "Late",
            status: "pending",
            dueDate: "2026-03-10",
            overdue: true,
          },
        ]}
        onComplete={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByTestId("task-overdue-late")).toBeInTheDocument();
    expect(screen.getByTestId("task-row-late")).toHaveClass("overdue");
  });

  it("hides mutate controls in read-only mode", () => {
    render(
      <TaskList
        readOnly
        tasks={[
          {
            id: "r1",
            title: "View only",
            status: "pending",
            dueDate: null,
          },
        ]}
        onComplete={vi.fn()}
        onDelete={vi.fn()}
        onUpdate={vi.fn()}
      />,
    );
    expect(screen.queryByText("Complete")).toBeNull();
    expect(screen.queryByText("Delete")).toBeNull();
    expect(screen.queryByTestId("task-save-r1")).toBeNull();
  });
});