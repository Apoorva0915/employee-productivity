import type { ReactNode } from "react";
import { BrandMark } from "./BrandMark";
import { ForecasterNav } from "./ForecasterNav";
import { NavIcon } from "./NavIcon";
import { PrimaryNav } from "./PrimaryNav";
import type { ActiveNav, ShellForecasterAccess } from "./types";

function homeHref(access: ShellForecasterAccess | null): string {
  if (!access || access.persona === "NONE") return "/tasks";
  if (access.homePath) return access.homePath;
  switch (access.persona) {
    case "PROJECT_MANAGER":
      return "/projects";
    case "MANAGEMENT":
      return "/report";
    default:
      return "/users";
  }
}

/** The one menu for every signed-in page. Below 1024px it is a drawer. */
export function AppSidebar({
  id,
  headerNav,
  showAdminNav,
  activeNav,
  forecasterAccess,
  onClose,
}: {
  id: string;
  headerNav?: ReactNode;
  showAdminNav: boolean;
  activeNav: ActiveNav;
  forecasterAccess: ShellForecasterAccess | null;
  onClose: () => void;
}) {
  const hasForecaster = Boolean(
    forecasterAccess && forecasterAccess.persona !== "NONE" && forecasterAccess.links.length > 0,
  );
  return (
    <div
      id={id}
      className="shell-sidebar"
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("a")) onClose();
      }}
    >
      <div className="shell-sidebar-head">
        <BrandMark href={homeHref(forecasterAccess)} />
        <button type="button" className="shell-icon-button shell-menu-close" aria-label="Close menu" onClick={onClose}>
          <NavIcon name="close" />
        </button>
      </div>
      <p className="shell-nav-group">Productivity</p>
      {headerNav ?? <PrimaryNav activeNav={activeNav} showAdminNav={showAdminNav} />}
      {hasForecaster ? (
        <>
          <p className="shell-nav-group">Forecaster</p>
          <ForecasterNav access={forecasterAccess} />
        </>
      ) : null}
    </div>
  );
}
