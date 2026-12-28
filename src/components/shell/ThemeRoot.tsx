import type { ReactNode } from "react";

/**
 * Tokens live on `:root` in globals.css.
 *
 * This must stay a real, non-focusable element: after a client navigation Next.js
 * focuses the first DOM node of the new page. Without a wrapper that node is the
 * skip link, which then pops up for people who never pressed Tab.
 */
export function ThemeRoot({ children }: { children: ReactNode }) {
  return <div className="app-root">{children}</div>;
}
