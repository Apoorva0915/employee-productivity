"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, PrimaryNav } from "@/components/shell";

type SessionUser = { id: string; email: string; role: string };
type Relationship = {
  id: string;
  managerId: string;
  reporteeId: string;
  managerEmail: string;
  reporteeEmail: string;
};

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [managerEmail, setManagerEmail] = useState("");
  const [reporteeEmail, setReporteeEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadSession = useCallback(async () => {
    const res = await fetch("/api/auth/session");
    const body = await res.json();
    if (!body.user) {
      router.replace("/login");
      return;
    }
    if (body.user.role !== "pilot_admin") {
      router.replace("/tasks");
      return;
    }
    setUser(body.user);
  }, [router]);

  const loadRelationships = useCallback(async () => {
    const res = await fetch("/api/org/relationships");
    if (!res.ok) {
      setError("Could not load relationships");
      return;
    }
    setRelationships(await res.json());
  }, []);

  useEffect(() => {
    void loadSession().then(() => loadRelationships());
  }, [loadSession, loadRelationships]);

  async function onSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  async function onAssign(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/org/relationships", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ managerEmail, reporteeEmail }),
    });
    if (!res.ok) {
      setError("Could not assign relationship");
      return;
    }
    setManagerEmail("");
    setReporteeEmail("");
    await loadRelationships();
  }

  async function onRemove(id: string) {
    setError(null);
    const res = await fetch(`/api/org/relationships/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Could not remove relationship");
      return;
    }
    await loadRelationships();
  }

  if (!user) {
    return null;
  }

  return (
    <AppShell
      showAdminNav
      activeNav="admin"
      headerNav={<PrimaryNav activeNav="admin" showAdminNav />}
      onSignOut={onSignOut}
    >
      <h1>Pilot admin</h1>
      <p>Assign manager ↔ reportee links.</p>
      <form onSubmit={onAssign} className="card">
        <label htmlFor="managerEmail">Manager email</label>
        <input
          id="managerEmail"
          type="email"
          value={managerEmail}
          onChange={(e) => setManagerEmail(e.target.value)}
          required
        />
        <label htmlFor="reporteeEmail">Reportee email</label>
        <input
          id="reporteeEmail"
          type="email"
          value={reporteeEmail}
          onChange={(e) => setReporteeEmail(e.target.value)}
          required
        />
        {error ? <p className="banner-error">{error}</p> : null}
        <button type="submit">Assign</button>
      </form>
      <section>
        <h2>Relationships</h2>
        {relationships.length === 0 ? (
          <p>No relationships yet.</p>
        ) : (
          <ul>
            {relationships.map((r) => (
              <li key={r.id}>
                {r.managerEmail} → {r.reporteeEmail}{" "}
                <button type="button" onClick={() => onRemove(r.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppShell>
  );
}
