"use client";

import { useEffect, type ReactNode } from "react";
import { AppShell } from "@/components/shell";
import type { AccessContext } from "@/lib/forecaster/types";
import { rememberForecasterAccess } from "./useForecasterAccess";

async function signOut() {
  await fetch("/api/auth/logout", { method: "POST" });
  window.location.href = "/login";
}

export function ForecasterFrame({ access, children }: { access: AccessContext; children: ReactNode }) {
  useEffect(() => {
    rememberForecasterAccess(access);
  }, [access]);

  return (
    <AppShell onSignOut={signOut} showAdminNav={access.user.role === "pilot_admin"} forecasterAccess={access}>
      {children}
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
