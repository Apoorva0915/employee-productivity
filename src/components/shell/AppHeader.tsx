import type { ReactNode } from "react";
import { BrandMark } from "./BrandMark";
import { ForecasterIdentity, ForecasterNav } from "./ForecasterNav";
import { PrimaryNav } from "./PrimaryNav";
import { SessionActions } from "./SessionActions";
import { ViewingPickerSlot } from "./ViewingPickerSlot";
import type { ActiveNav, ShellForecasterAccess } from "./types";

function homeHref(access: ShellForecasterAccess): string {
  if (access.homePath) return access.homePath;
  switch (access.persona) {
    case "PROJECT_MANAGER":
      return "/projects";
    case "MANAGEMENT":
      return "/report";
    case "SYSTEM_ADMIN":
      return "/users";
    default:
      return "/tasks";
  }
}

export function AppHeader({
  headerNav,
  viewingPicker,
  showAdminNav = false,
  activeNav = null,
  onSignOut,
  forecasterAccess = null,
}: {
  headerNav?: ReactNode;
  viewingPicker?: ReactNode;
  showAdminNav?: boolean;
  activeNav?: ActiveNav;
  onSignOut: () => void | Promise<void>;
  forecasterAccess?: ShellForecasterAccess | null;
}) {
  return (
    <header className="shell-header" data-testid="shell-header">
      <BrandMark href={forecasterAccess && forecasterAccess.persona !== "NONE" ? homeHref(forecasterAccess) : "/tasks"} />
      <div className="shell-header-navs">
        {headerNav ?? <PrimaryNav activeNav={activeNav} showAdminNav={showAdminNav} />}
        {forecasterAccess && forecasterAccess.persona !== "NONE" ? <ForecasterNav access={forecasterAccess} /> : null}
      </div>
      <div className="shell-header-actions">
        {forecasterAccess && forecasterAccess.persona !== "NONE" ? <ForecasterIdentity access={forecasterAccess} /> : null}
        <ViewingPickerSlot>{viewingPicker}</ViewingPickerSlot>
        <SessionActions onSignOut={onSignOut} />
      </div>
    </header>
  );
}
