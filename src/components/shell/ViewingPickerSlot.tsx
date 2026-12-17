import type { ReactNode } from "react";

export function ViewingPickerSlot({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return <div data-testid="shell-viewing-slot">{children}</div>;
}
