import type { ReactNode } from "react";
import { BrandMark } from "./BrandMark";
import { SkipLink } from "./SkipLink";
import { ThemeRoot } from "./ThemeRoot";

/** Slim unauthenticated chrome (C10-compatible; main slot only). */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <ThemeRoot>
      <div className="shell-auth" data-testid="shell-auth">
        <SkipLink />
        <div className="shell-auth-brand">
          <BrandMark />
        </div>
        <main id="main-content" className="shell-auth-main" data-testid="shell-main">
          {children}
        </main>
      </div>
    </ThemeRoot>
  );
}
