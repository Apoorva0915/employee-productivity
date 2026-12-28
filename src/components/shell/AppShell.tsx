"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AppHeader } from "./AppHeader";
import { AppMain } from "./AppMain";
import { AppSidebar } from "./AppSidebar";
import { SkipLink } from "./SkipLink";
import { ThemeRoot } from "./ThemeRoot";
import type { ActiveNav, ShellForecasterAccess } from "./types";

const MENU_ID = "shell-menu";

export type AppShellProps = {
  children: ReactNode;
  headerNav?: ReactNode;
  viewingPicker?: ReactNode;
  showAdminNav?: boolean;
  activeNav?: ActiveNav;
  onSignOut: () => void | Promise<void>;
  forecasterAccess?: ShellForecasterAccess | null;
};

/** C10 AppShell — slots: headerNav (menu links), viewingPicker, main (children). */
export function AppShell({
  children,
  headerNav,
  viewingPicker,
  showAdminNav = false,
  activeNav = null,
  onSignOut,
  forecasterAccess = null,
}: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;
    const menuButton = menuButtonRef.current;
    const menu = document.getElementById(MENU_ID);
    const focusable = () => Array.from(menu?.querySelectorAll<HTMLElement>("a[href], button") ?? []);
    focusable()[0]?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      menuButton?.focus();
    };
  }, [menuOpen]);

  return (
    <ThemeRoot>
      <SkipLink />
      <div className={menuOpen ? "app-shell is-menu-open" : "app-shell"}>
        <AppSidebar
          id={MENU_ID}
          headerNav={headerNav}
          showAdminNav={showAdminNav || forecasterAccess?.persona === "SYSTEM_ADMIN"}
          activeNav={activeNav}
          forecasterAccess={forecasterAccess}
          onClose={closeMenu}
        />
        <div className="shell-scrim" aria-hidden="true" onClick={closeMenu} />
        <div className="shell-body">
          <AppHeader
            viewingPicker={viewingPicker}
            onSignOut={onSignOut}
            forecasterAccess={forecasterAccess}
            menuId={MENU_ID}
            menuOpen={menuOpen}
            menuButtonRef={menuButtonRef}
            onOpenMenu={() => setMenuOpen(true)}
          />
          <AppMain>{children}</AppMain>
        </div>
      </div>
    </ThemeRoot>
  );
}
