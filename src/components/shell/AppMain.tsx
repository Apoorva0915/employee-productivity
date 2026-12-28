import type { ReactNode } from "react";

export function AppMain({ children, id = "main-content" }: { children: ReactNode; id?: string }) {
  return (
    <main id={id} className="shell-main" data-testid="shell-main" tabIndex={-1}>
      {children}
    </main>
  );
}
