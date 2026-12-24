"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppShell } from "@/components/shell";
import type { AccessContext } from "@/lib/forecaster/types";

async function signOut() {
  await fetch("/api/auth/logout", { method: "POST" });
  window.location.href = "/login";
}

function active(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function monthLabel(month: string): string {
  const [year, mon] = month.split("-").map(Number);
  if (!year || !mon) return month;
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, mon - 1, 1)),
  );
}

export function ForecasterFrame({ access, children }: { access: AccessContext; children: ReactNode }) {
  const pathname = usePathname();
  const productivity = [
    { id: "tasks", href: "/tasks", label: "Tasks" },
    { id: "daily", href: "/summaries/daily", label: "Daily summary" },
    { id: "weekly", href: "/summaries/weekly", label: "Weekly summary" },
    ...(access.user.role === "pilot_admin" ? [{ id: "admin", href: "/admin", label: "Admin" }] : []),
  ];
  return (
    <AppShell
      onSignOut={signOut}
      showAdminNav={access.user.role === "pilot_admin"}
      forecasterAccess={access}
      wide
    >
      <div className="forecaster-layout">
        <aside className="forecaster-menu" aria-label="Menu">
          <p className="forecaster-menu-group">Productivity</p>
          <nav aria-label="Productivity menu">
            {productivity.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={active(pathname, item.href) ? "forecaster-menu-link is-active" : "forecaster-menu-link"}
                aria-current={active(pathname, item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {access.links.length > 0 ? (
            <>
              <p className="forecaster-menu-group">Forecaster</p>
              <nav aria-label="Forecaster menu">
                {access.links.map((link) => (
                  <Link
                    key={link.id}
                    href={link.href}
                    className={active(pathname, link.href) ? "forecaster-menu-link is-active" : "forecaster-menu-link"}
                    aria-current={active(pathname, link.href) ? "page" : undefined}
                  >
                    {link.label}
                    {typeof link.count === "number" ? (
                      <span
                        className="forecaster-nav-count"
                        aria-label={`${link.count} projects not submitted for ${monthLabel(access.forecastWindow.months[0])}`}
                      >
                        {link.count}
                      </span>
                    ) : null}
                  </Link>
                ))}
              </nav>
            </>
          ) : null}
        </aside>
        <div className="forecaster-content">{children}</div>
      </div>
    </AppShell>
  );
}

export function UnavailableForecasterPage({ title }: { title: string }) {
  return (
    <main className="forecaster-unavailable">
      <h1>{title}</h1>
      <div className="forecaster-feedback forecaster-feedback-error" role="alert">
        <p>{title} could not be loaded because access is unavailable.</p>
        <a className="button secondary" href="">
          Retry
        </a>
      </div>
    </main>
  );
}
