import type { ReactNode } from "react";
import { AppHeader } from "./AppHeader";
import { AppMain } from "./AppMain";
import { SkipLink } from "./SkipLink";
import { ThemeRoot } from "./ThemeRoot";
import type { ActiveNav } from "./types";

export type AppShellProps = {
  children: ReactNode;
  headerNav?: ReactNode;
  viewingPicker?: ReactNode;
  showAdminNav?: boolean;
  activeNav?: ActiveNav;
  onSignOut: () => void | Promise<void>;
};

/** C10 AppShell — slots: headerNav, viewingPicker, main (children). */
export function AppShell({
  children,
  headerNav,
  viewingPicker,
  showAdminNav = false,
  activeNav = null,
  onSignOut,
}: AppShellProps) {
  return (
    <ThemeRoot>
      <SkipLink />
      <AppHeader
        headerNav={headerNav}
        viewingPicker={viewingPicker}
        showAdminNav={showAdminNav}
        activeNav={activeNav}
        onSignOut={onSignOut}
      />
      <AppMain>{children}</AppMain>
    </ThemeRoot>
  );
}
