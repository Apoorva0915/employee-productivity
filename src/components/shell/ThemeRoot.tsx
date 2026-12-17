import type { ReactNode } from "react";

/** Tokens live on `:root` in globals.css; wrapper reserved for future overrides. */
export function ThemeRoot({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
