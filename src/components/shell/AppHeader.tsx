import type { ReactNode } from "react";
import { BrandMark } from "./BrandMark";
import { PrimaryNav } from "./PrimaryNav";
import { SessionActions } from "./SessionActions";
import { ViewingPickerSlot } from "./ViewingPickerSlot";
import type { ActiveNav } from "./types";

export function AppHeader({
  headerNav,
  viewingPicker,
  showAdminNav = false,
  activeNav = null,
  onSignOut,
}: {
  headerNav?: ReactNode;
  viewingPicker?: ReactNode;
  showAdminNav?: boolean;
  activeNav?: ActiveNav;
  onSignOut: () => void | Promise<void>;
}) {
  return (
    <header className="shell-header" data-testid="shell-header">
      <BrandMark href="/tasks" />
      {headerNav ?? <PrimaryNav activeNav={activeNav} showAdminNav={showAdminNav} />}
      <div className="shell-header-actions">
        <ViewingPickerSlot>{viewingPicker}</ViewingPickerSlot>
        <SessionActions onSignOut={onSignOut} />
      </div>
    </header>
  );
}
