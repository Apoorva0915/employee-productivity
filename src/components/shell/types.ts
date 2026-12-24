export type ActiveNav = "tasks" | "daily" | "weekly" | "admin" | null;

export type ShellForecasterAccess = {
  user: { email: string; displayName: string };
  persona: "PROJECT_MANAGER" | "MANAGEMENT" | "SYSTEM_ADMIN" | "NONE";
  homePath?: string;
  links: Array<{ id: string; label: string; href: string; count?: number | null }>;
  forecastWindow: { months: [string, string, string] };
};
