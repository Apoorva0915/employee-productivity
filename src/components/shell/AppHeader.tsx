import type { ReactNode, Ref } from "react";
import { ForecasterIdentity, ForecastWindow } from "./ForecasterNav";
import { NavIcon } from "./NavIcon";
import { SessionActions } from "./SessionActions";
import { ViewingPickerSlot } from "./ViewingPickerSlot";
import type { ShellForecasterAccess } from "./types";

/** Slim top bar: page context on the left, the signed-in person on the right. */
export function AppHeader({
  viewingPicker,
  onSignOut,
  forecasterAccess = null,
  menuId,
  menuOpen,
  menuButtonRef,
  onOpenMenu,
}: {
  viewingPicker?: ReactNode;
  onSignOut: () => void | Promise<void>;
  forecasterAccess?: ShellForecasterAccess | null;
  menuId: string;
  menuOpen: boolean;
  menuButtonRef?: Ref<HTMLButtonElement>;
  onOpenMenu: () => void;
}) {
  return (
    <header className="shell-header" data-testid="shell-header">
      <button
        ref={menuButtonRef}
        type="button"
        className="shell-icon-button shell-menu-open"
        data-testid="shell-menu-open"
        aria-label="Open menu"
        aria-expanded={menuOpen}
        aria-controls={menuId}
        onClick={onOpenMenu}
      >
        <NavIcon name="menu" />
      </button>
      <ForecastWindow access={forecasterAccess} />
      <div className="shell-header-actions">
        <ViewingPickerSlot>{viewingPicker}</ViewingPickerSlot>
        <ForecasterIdentity access={forecasterAccess} />
        <SessionActions onSignOut={onSignOut} />
      </div>
    </header>
  );
}
