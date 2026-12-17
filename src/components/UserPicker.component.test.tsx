import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { UserPicker } from "@/components/UserPicker";

describe("UserPicker frontend", () => {
  it("changing toggle calls onChange with selected userId", () => {
    const onChange = vi.fn();
    render(
      <UserPicker
        currentUserId="u1"
        selectedUserId="u1"
        users={[{ id: "u2", email: "other@example.com" }]}
        onChange={onChange}
      />,
    );
    fireEvent.change(screen.getByTestId("user-picker-select"), { target: { value: "u2" } });
    expect(onChange).toHaveBeenCalledWith("u2");
  });
});
