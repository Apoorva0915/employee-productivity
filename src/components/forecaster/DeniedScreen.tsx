"use client";

import Link from "next/link";
import type { AccessContext, ForecasterPage } from "@/lib/forecaster/types";
import { personaLabel } from "./shared";

const PAGE_LABEL: Record<ForecasterPage, string> = {
  projects: "Projects",
  forecast: "Forecast month",
  tracker: "Submission tracker",
  report: "Org report",
  advisor: "Reskill vs hire advisor",
  users: "Users & roles",
  audit: "Audit & AI log",
};

const HOME_LABEL: Record<string, string> = {
  "/projects": "Projects",
  "/report": "Org report",
  "/users": "Users & roles",
  "/tasks": "Tasks",
};

export function DeniedScreen({ access, page }: { access: AccessContext; page: ForecasterPage | null }) {
  const pageName = page ? PAGE_LABEL[page] : "this page";
  const home = HOME_LABEL[access.homePath] ?? "home";
  return (
    <section className="card forecaster-denied">
      <h1>You don&apos;t have access to this page</h1>
      <p>
        Your persona ({personaLabel(access.persona)}) can&apos;t open {pageName}.
      </p>
      <p>No project or forecast data was sent.</p>
      <Link className="button" href={access.homePath}>
        Go to {home}
      </Link>
    </section>
  );
}
