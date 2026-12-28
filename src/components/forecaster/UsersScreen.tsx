"use client";

import { useCallback, useEffect, useState } from "react";
import type { ExistingRole, Persona } from "@/lib/forecaster/types";
import { ConfirmationDialog, DataTable, FeedbackBanner, personaLabel, problemDetail } from "./shared";

type AdminUser = {
  id: string;
  email: string;
  displayName: string;
  role: ExistingRole;
  persona: Persona;
  personaFixed: boolean;
  ownedProjects: Array<{ id: string; name: string }>;
  canReassign: boolean;
  [key: string]: unknown;
};

type Choice = "NONE" | "PROJECT_MANAGER" | "MANAGEMENT";

const CHOICES: Array<{ value: Choice; label: string }> = [
  { value: "NONE", label: "No forecaster persona" },
  { value: "PROJECT_MANAGER", label: "Project Manager" },
  { value: "MANAGEMENT", label: "Management" },
];

export function UsersScreen() {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [drafts, setDrafts] = useState<Record<string, Choice>>({});
  const [notice, setNotice] = useState<{ kind: "success" | "conflict" | "error"; message: string } | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [reassign, setReassign] = useState<{
    projectId: string;
    projectName: string;
    owner: AdminUser;
    nextOwner: string;
  } | null>(null);

  const load = useCallback(async () => {
    setState("loading");
    try {
      const res = await fetch("/api/forecaster/users");
      if (res.status === 401) {
        window.location.href = "/login?next=%2Fusers";
        return;
      }
      if (!res.ok) {
        setState("error");
        return;
      }
      const body = (await res.json()) as { users: AdminUser[] };
      setUsers(body.users);
      const next: Record<string, Choice> = {};
      for (const user of body.users) {
        if (user.persona !== "SYSTEM_ADMIN") next[user.id] = user.persona;
      }
      setDrafts(next);
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function savePersona(user: AdminUser) {
    const persona = drafts[user.id] ?? (user.persona === "SYSTEM_ADMIN" ? "NONE" : user.persona);
    setSaving(user.id);
    setNotice(null);
    try {
      const res = await fetch(`/api/forecaster/users/${encodeURIComponent(user.id)}/persona`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona }),
      });
      if (res.status === 401) {
        window.location.href = "/login?next=%2Fusers";
        return;
      }
      if (!res.ok) {
        const detail = await problemDetail(res, "The persona could not be saved.");
        setNotice({
          kind: res.status === 409 ? "conflict" : "error",
          message:
            res.status === 409 && /reassigned/i.test(detail)
              ? "Reassign this Project Manager's projects before changing the persona."
              : detail,
        });
        return;
      }
      setNotice({ kind: "success", message: "Persona updated and recorded in the audit log." });
      await load();
    } catch {
      setNotice({ kind: "error", message: "The persona could not be saved." });
    } finally {
      setSaving(null);
    }
  }

  async function confirmReassign() {
    if (!reassign || !reassign.nextOwner) return;
    const current = reassign;
    setNotice(null);
    try {
      const res = await fetch(`/api/forecaster/projects/${encodeURIComponent(current.projectId)}/ownership`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ownerUserId: current.nextOwner }),
      });
      if (res.status === 401) {
        window.location.href = "/login?next=%2Fusers";
        return;
      }
      if (!res.ok) {
        const detail = await problemDetail(res, "Ownership could not be reassigned.");
        setNotice({ kind: res.status === 409 ? "conflict" : "error", message: detail });
        setReassign(null);
        return;
      }
      setReassign(null);
      setNotice({ kind: "success", message: "Ownership reassigned and recorded in the audit log." });
      await load();
    } catch {
      setReassign(null);
      setNotice({ kind: "error", message: "Ownership could not be reassigned." });
    }
  }

  const managers = (users ?? []).filter((user) => user.persona === "PROJECT_MANAGER");

  return (
    <div className="stack">
      <header className="page-header">
        <h1>Users &amp; roles</h1>
        <p>Assign a forecaster persona. The existing employee, manager, or pilot_admin role stays.</p>
      </header>
      {notice ? (
        <FeedbackBanner
          kind={notice.kind}
          message={notice.message}
          onRetry={notice.kind === "error" ? () => void load() : undefined}
        />
      ) : null}
      {state === "loading" ? <FeedbackBanner kind="loading" message="Loading users…" /> : null}
      {state === "error" ? (
        <FeedbackBanner
          kind="error"
          message="Users could not be loaded."
          onRetry={() => void load()}
          retryTestId="users-retry"
        />
      ) : null}
      {state === "ready" && users ? (
        <section className="card">
          <DataTable
            caption="Users and roles"
            emptyLabel="No users are available."
            rows={users}
            rowKey={(user) => user.id}
            columns={[
              { key: "user", header: "User", short: true },
              { key: "email", header: "Email" },
              { key: "role", header: "Existing role" },
              { key: "persona", header: "Forecaster persona" },
            ]}
            renderCell={(user, key) => {
              if (key === "user") return <strong className="forecaster-strong">{user.displayName}</strong>;
              if (key === "email") return user.email;
              if (key === "role") return <span className="badge badge-status">{user.role.replace("_", " ")}</span>;
              if (user.personaFixed || user.persona === "SYSTEM_ADMIN") {
                return <span className="forecaster-chip">System Admin · fixed</span>;
              }
              const owns = user.ownedProjects.length > 0;
              return (
                <div className="forecaster-persona-cell">
                  <fieldset className="forecaster-choices">
                    <legend className="forecaster-sr">Forecaster persona for {user.displayName}</legend>
                    {CHOICES.map((choice) => (
                      <label key={choice.value}>
                        <input
                          type="radio"
                          name={`persona-${user.id}`}
                          value={choice.value}
                          data-testid={`users-persona-${user.id}-${choice.value}`}
                          checked={(drafts[user.id] ?? user.persona) === choice.value}
                          onChange={() => setDrafts((prev) => ({ ...prev, [user.id]: choice.value }))}
                        />
                        {choice.label}
                      </label>
                    ))}
                  </fieldset>
                  <button
                    type="button"
                    className="secondary small"
                    data-testid={`users-save-persona-${user.id}`}
                    disabled={saving === user.id || (drafts[user.id] ?? user.persona) === user.persona}
                    onClick={() => void savePersona(user)}
                  >
                    Save persona
                  </button>
                  <div className="forecaster-owns">
                    <span className="forecaster-meta">Owns:</span>{" "}
                    {owns
                      ? user.ownedProjects.map((project) => (
                          <span key={project.id} className="forecaster-owned">
                            {project.name}
                            <button
                              type="button"
                              className="secondary small"
                              data-testid={`users-reassign-${project.id}`}
                              disabled={!user.canReassign}
                              onClick={() => {
                                const others = managers.filter((manager) => manager.id !== user.id);
                                setReassign({
                                  projectId: project.id,
                                  projectName: project.name,
                                  owner: user,
                                  nextOwner: others[0]?.id ?? "",
                                });
                              }}
                            >
                              Reassign {project.name}
                            </button>
                          </span>
                        ))
                      : "—"}
                  </div>
                </div>
              );
            }}
          />
          <p className="muted forecaster-footnote">
            A Project Manager who owns projects cannot change persona until those projects are reassigned.
          </p>
        </section>
      ) : null}
      <ConfirmationDialog
        open={reassign !== null}
        title={reassign ? `Reassign ${reassign.projectName}` : "Reassign"}
        body={
          reassign
            ? `Current owner: ${reassign.owner.displayName}. The new owner will see ${reassign.projectName}. The previous owner will not.`
            : ""
        }
        confirmLabel={reassign ? `Reassign ${reassign.projectName}` : "Reassign"}
        confirmDisabled={!reassign?.nextOwner}
        onConfirm={() => void confirmReassign()}
        onCancel={() => setReassign(null)}
      >
        {reassign ? (
          <label className="forecaster-field">
            New owner
            <select
              data-testid="users-reassign-owner"
              value={reassign.nextOwner}
              onChange={(event) => setReassign({ ...reassign, nextOwner: event.target.value })}
            >
              {managers
                .filter((manager) => manager.id !== reassign.owner.id)
                .map((manager) => (
                  <option key={manager.id} value={manager.id}>
                    {manager.displayName} · {personaLabel(manager.persona)}
                  </option>
                ))}
            </select>
          </label>
        ) : null}
      </ConfirmationDialog>
    </div>
  );
}
