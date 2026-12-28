"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon } from "./NavIcon";
import type { ShellForecasterAccess } from "./types";

const PERSONA_LABEL: Record<ShellForecasterAccess["persona"], string> = {
  PROJECT_MANAGER: "Project Manager",
  MANAGEMENT: "Management",
  SYSTEM_ADMIN: "System Admin",
  NONE: "",
};

function monthLabel(month: string): string {
  const [year, mon] = month.split("-").map(Number);
  if (!year || !mon) return month;
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, mon - 1, 1)),
  );
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function linkActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function ForecasterNav({ access }: { access?: ShellForecasterAccess | null }) {
  const pathname = usePathname();
  if (!access || access.persona === "NONE" || access.links.length === 0) return null;
  return (
    <nav className="shell-nav" aria-label="Forecaster menu" data-testid="forecaster-nav">
      {access.links.map((link) => (
        <Link
          key={link.id}
          href={link.href}
          className="shell-nav-link"
          aria-current={linkActive(pathname, link.href) ? "page" : undefined}
        >
          <NavIcon name={link.id} />
          {link.label}
          {typeof link.count === "number" ? (
            <span
              className={link.count > 0 ? "shell-nav-count" : "shell-nav-count is-zero"}
              aria-label={`${link.count} projects not submitted for ${monthLabel(access.forecastWindow.months[0])}`}
            >
              {link.count}
            </span>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}

export function ForecastWindow({ access }: { access?: ShellForecasterAccess | null }) {
  if (!access || access.persona === "NONE") return null;
  const months = access.forecastWindow.months;
  return (
    <p className="shell-window" data-testid="forecaster-window">
      <span className="shell-window-label">Forecast window</span>
      <span>{`${monthLabel(months[0])} – ${monthLabel(months[2])}`}</span>
    </p>
  );
}

export function ForecasterIdentity({ access }: { access?: ShellForecasterAccess | null }) {
  if (!access) return null;
  const role = PERSONA_LABEL[access.persona];
  return (
    <div className="shell-person" data-testid="forecaster-identity">
      <span className="shell-avatar" aria-hidden="true">
        {initials(access.user.displayName)}
      </span>
      <span className="shell-person-text">
        <span className="shell-person-name">{access.user.displayName}</span>
        {role ? <span className="shell-person-role">{role}</span> : null}
      </span>
    </div>
  );
}
