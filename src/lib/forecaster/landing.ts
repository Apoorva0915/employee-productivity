import type { AccessLink, ForecasterPage, Persona } from "./types";

export function homePathFor(persona: Persona): string {
  switch (persona) {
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

export function linksFor(persona: Persona, trackerCount?: number | null): AccessLink[] {
  const projects: AccessLink = { id: "projects", label: "Projects", href: "/projects" };
  const tracker: AccessLink = {
    id: "tracker",
    label: "Submission tracker",
    href: "/tracker",
    ...(trackerCount === undefined ? {} : { count: trackerCount }),
  };
  const report: AccessLink = { id: "report", label: "Org report", href: "/report" };
  const advisor: AccessLink = { id: "advisor", label: "Reskill vs hire advisor", href: "/advisor" };
  const users: AccessLink = { id: "users", label: "Users & roles", href: "/users" };
  const audit: AccessLink = { id: "audit", label: "Audit & AI log", href: "/audit" };

  if (persona === "PROJECT_MANAGER") return [projects];
  if (persona === "MANAGEMENT") return [projects, tracker, report, advisor];
  if (persona === "SYSTEM_ADMIN") return [projects, tracker, report, advisor, users, audit];
  return [];
}

export function pageAllowed(persona: Persona, page: ForecasterPage): boolean {
  if (persona === "NONE") return false;
  if (page === "projects" || page === "forecast") return true;
  if (page === "users" || page === "audit") return persona === "SYSTEM_ADMIN";
  return persona === "MANAGEMENT" || persona === "SYSTEM_ADMIN";
}

export function forecastWindow(now: Date = new Date()): [string, string, string] {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const months: string[] = [];
  for (let offset = 1; offset <= 3; offset += 1) {
    const index = month - 1 + offset;
    const y = year + Math.floor(index / 12);
    const m = (index % 12) + 1;
    months.push(`${y}-${String(m).padStart(2, "0")}`);
  }
  return [months[0], months[1], months[2]];
}

function decodeUntilStable(value: string): string | null {
  let current = value;
  for (let i = 0; i < 5; i += 1) {
    let decoded: string;
    try {
      decoded = decodeURIComponent(current);
    } catch {
      return null;
    }
    if (decoded === current) return current;
    current = decoded;
  }
  try {
    const again = decodeURIComponent(current);
    if (again !== current) return null;
  } catch {
    return null;
  }
  return current;
}

export function safeInternalPath(requested: string | null | undefined): string | null {
  if (!requested) return null;
  const decoded = decodeUntilStable(requested);
  if (!decoded) return null;
  if (!decoded.startsWith("/") || decoded.startsWith("//")) return null;
  if (decoded.includes("\\")) return null;
  if (/[\u0000-\u001f\u007f]/.test(decoded)) return null;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(decoded)) return null;
  const afterLead = decoded.slice(1);
  if (/^(%2f|%5c)/i.test(afterLead)) return null;
  if (decoded.includes("://")) return null;
  return decoded;
}

export function pageForPath(path: string): ForecasterPage | "tasks" | "denied" | null {
  const pathname = path.split("?")[0].split("#")[0];
  if (pathname === "/tasks" || pathname === "/summaries/daily" || pathname === "/summaries/weekly" || pathname === "/admin") {
    return "tasks";
  }
  if (pathname === "/denied") return "denied";
  if (pathname === "/projects" || /^\/projects\/[^/]+$/.test(pathname)) return "projects";
  if (/^\/projects\/[^/]+\/forecast\/[^/]+$/.test(pathname)) return "forecast";
  if (pathname === "/tracker") return "tracker";
  if (pathname === "/report") return "report";
  if (pathname === "/advisor") return "advisor";
  if (pathname === "/users") return "users";
  if (pathname === "/audit") return "audit";
  return null;
}

export function mayOpenPath(persona: Persona, path: string): boolean {
  const page = pageForPath(path);
  if (page === "tasks" || page === "denied") return true;
  if (!page) return false;
  return pageAllowed(persona, page);
}

export function chooseLandingPath(persona: Persona, requestedInternalPath?: string | null): string {
  const safe = safeInternalPath(requestedInternalPath);
  if (safe && mayOpenPath(persona, safe)) return safe;
  return homePathFor(persona);
}
