import Link from "next/link";
import type { ActiveNav } from "./types";

const ITEMS: { id: Exclude<ActiveNav, null | "admin">; href: string; label: string }[] = [
  { id: "tasks", href: "/tasks", label: "Tasks" },
  { id: "daily", href: "/summaries/daily", label: "Daily summary" },
  { id: "weekly", href: "/summaries/weekly", label: "Weekly summary" },
];

export function PrimaryNav({
  activeNav = null,
  showAdminNav = false,
}: {
  activeNav?: ActiveNav;
  showAdminNav?: boolean;
}) {
  return (
    <nav className="shell-nav" aria-label="Primary" data-testid="shell-nav">
      {ITEMS.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          aria-current={activeNav === item.id ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
      {showAdminNav ? (
        <Link
          href="/admin"
          aria-current={activeNav === "admin" ? "page" : undefined}
          data-testid="shell-nav-admin"
        >
          Admin
        </Link>
      ) : null}
    </nav>
  );
}
