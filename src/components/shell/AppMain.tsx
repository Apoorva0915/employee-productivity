import type { ReactNode } from "react";

export function AppMain({
  children,
  id = "main-content",
  wide = false,
}: {
  children: ReactNode;
  id?: string;
  wide?: boolean;
}) {
  return (
    <main id={id} className={wide ? "shell-main shell-main-wide" : "shell-main"} data-testid="shell-main">
      {children}
    </main>
  );
}
