"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  AccessContext,
  BaselineRoleKey,
  ForecastMonth,
  ForecastReasonKey,
  ForecastRowView,
  TechnologyView,
} from "@/lib/forecaster/types";
import { monthStatusLabel } from "@/lib/forecaster/month-status";
import {
  ConfirmationDialog,
  FeedbackBanner,
  StatusChip,
  formatMonth,
  formatWhen,
  problemDetail,
  signed,
} from "./shared";

const ROLE_LABELS: Record<string, string> = {
  TL: "Tech Lead",
  DEV: "Developer",
  QA: "QA",
  BA: "Business Analyst",
  SM: "Scrum Master / PM",
};

const REASON_LABELS: Record<string, string> = {
  NEW_PROJECT: "New project",
  EXISTING_ACCOUNT: "Existing account",
};

type ScreenState = "loading" | "ready" | "empty" | "error";

const emptyRowForm: {
  role: BaselineRoleKey;
  technologyId: string;
  skills: string;
  change: string;
  probability: string;
  reason: ForecastReasonKey;
} = {
  role: "DEV",
  technologyId: "",
  skills: "",
  change: "1",
  probability: "",
  reason: "NEW_PROJECT",
};

export function ForecastMonthScreen({
  access,
  projectId,
  month,
}: {
  access: AccessContext;
  projectId: string;
  month: string;
}) {
  const readOnly = access.persona === "MANAGEMENT";
  const [forecast, setForecast] = useState<ForecastMonth | null>(null);
  const [technologies, setTechnologies] = useState<TechnologyView[]>([]);
  const [baselineSkills, setBaselineSkills] = useState<Record<string, string[]>>({});
  const [state, setState] = useState<ScreenState>("loading");
  const [message, setMessage] = useState<string | null>(null);
  const [rowForm, setRowForm] = useState(emptyRowForm);
  const [noteDraft, setNoteDraft] = useState("");
  const [unsaved, setUnsaved] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<ForecastRowView | null>(null);
  const [editTarget, setEditTarget] = useState<ForecastRowView | null>(null);
  const [busy, setBusy] = useState(false);

  const apiBase = useMemo(
    () => `/api/forecaster/projects/${encodeURIComponent(projectId)}/forecast/${encodeURIComponent(month)}`,
    [projectId, month],
  );

  const load = useCallback(async () => {
    setState("loading");
    setMessage(null);
    try {
      const [forecastRes, techRes, projectRes] = await Promise.all([
        fetch(apiBase),
        fetch(`/api/forecaster/technologies?projectId=${encodeURIComponent(projectId)}`),
        fetch(`/api/forecaster/projects/${encodeURIComponent(projectId)}`),
      ]);
      if (forecastRes.status === 401) {
        window.location.href = `/login?next=${encodeURIComponent(`/projects/${projectId}/forecast/${month}`)}`;
        return;
      }
      if (forecastRes.status === 403 || forecastRes.status === 404) {
        window.location.href = `/denied?page=forecast&project=${encodeURIComponent(projectId)}`;
        return;
      }
      if (!forecastRes.ok) {
        setState("error");
        return;
      }
      const body = (await forecastRes.json()) as ForecastMonth;
      setForecast(body);
      setNoteDraft(body.note);
      setUnsaved(false);
      if (techRes.ok) {
        const techBody = (await techRes.json()) as { technologies: TechnologyView[] };
        setTechnologies(techBody.technologies ?? []);
      }
      if (projectRes.ok) {
        const projectBody = (await projectRes.json()) as {
          baseline?: Array<{ technologyId: string; skills: string[] }>;
        };
        const next: Record<string, string[]> = {};
        for (const group of projectBody.baseline ?? []) {
          next[group.technologyId] = group.skills ?? [];
        }
        setBaselineSkills(next);
      }
      setState(body.rows.length === 0 ? "empty" : "ready");
    } catch {
      setState("error");
    }
  }, [apiBase, projectId, month]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!unsaved) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [unsaved]);

  async function refreshFrom(body: ForecastMonth) {
    setForecast(body);
    setNoteDraft(body.note);
    setUnsaved(false);
    setState(body.rows.length === 0 ? "empty" : "ready");
  }

  async function postJson(path: string, payload: unknown) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setMessage(await problemDetail(res, "The save failed"));
        return null;
      }
      return (await res.json()) as ForecastMonth;
    } finally {
      setBusy(false);
    }
  }

  async function putJson(path: string, payload: unknown) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(path, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setMessage(await problemDetail(res, "The save failed"));
        return null;
      }
      return (await res.json()) as ForecastMonth;
    } finally {
      setBusy(false);
    }
  }

  function startEdit(row: ForecastRowView) {
    setEditTarget(row);
    setRowForm({
      role: row.role,
      technologyId: row.technologyId,
      skills: row.skills,
      change: String(row.change),
      probability: String(row.probability),
      reason: row.reason,
    });
    setUnsaved(true);
  }

  function cancelEdit() {
    setEditTarget(null);
    setRowForm(emptyRowForm);
    setUnsaved(false);
  }

  async function addRow() {
    if (!forecast || readOnly || !forecast.editable) return;
    const change = Number(rowForm.change);
    if (rowForm.probability.trim() === "") {
      setMessage("Probability is required");
      return;
    }
    const probability = Number(rowForm.probability);
    const payload = {
      role: rowForm.role,
      technologyId: rowForm.technologyId,
      skills: rowForm.skills,
      change,
      probability,
      reason: rowForm.reason,
    };
    const body = editTarget
      ? await putJson(`${apiBase}/rows/${encodeURIComponent(editTarget.id)}`, {
          revision: forecast.revision,
          row: payload,
        })
      : await postJson(`${apiBase}/rows`, {
          revision: forecast.revision,
          rows: [payload],
        });
    if (body) {
      setEditTarget(null);
      setRowForm(emptyRowForm);
    }
    if (body) await refreshFrom(body);
  }

  async function removeRow() {
    if (!forecast || !removeTarget || readOnly) return;
    setBusy(true);
    try {
      const res = await fetch(
        `${apiBase}/rows/${encodeURIComponent(removeTarget.id)}?revision=${forecast.revision}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        setMessage(await problemDetail(res, "The row could not be removed"));
        return;
      }
      const body = (await res.json()) as ForecastMonth;
      await refreshFrom(body);
    } finally {
      setBusy(false);
      setRemoveTarget(null);
    }
  }

  async function saveNote() {
    if (!forecast || readOnly || !forecast.editable) return;
    const body = await putJson(`${apiBase}/draft`, { revision: forecast.revision, note: noteDraft });
    if (body) await refreshFrom(body);
  }

  async function submitMonth() {
    if (!forecast || readOnly || !forecast.editable) return;
    const body = await postJson(`${apiBase}/submit`, { revision: forecast.revision, note: noteDraft });
    if (body) await refreshFrom(body);
  }

  async function reviseMonth() {
    if (!forecast || readOnly) return;
    setBusy(true);
  try {
      const res = await fetch(`${apiBase}/revise`, { method: "POST" });
      if (!res.ok) {
        setMessage(await problemDetail(res, "Revise failed"));
        return;
      }
      const body = (await res.json()) as ForecastMonth;
      await refreshFrom(body);
    } finally {
      setBusy(false);
    }
  }

  const statusLabel = forecast
    ? monthStatusLabel({
        month: forecast.month,
        status: forecast.status,
        submittedVersion: forecast.versionStatus === "FINAL" ? forecast.version : null,
        hasDraft: forecast.versionStatus === "DRAFT" && forecast.status === "SUBMITTED",
        noChange: forecast.rows.length === 0 && forecast.versionStatus === "FINAL",
      })
    : "";

  return (
    <div className="forecaster-screen" data-testid="forecast-month-screen">
      <header className="forecaster-screen-header">
        <Link href={`/projects/${encodeURIComponent(projectId)}`} className="back-link" data-testid="back-to-project">
          ← Project
        </Link>
        <h1>Forecast {formatMonth(month)}</h1>
        {forecast ? (
          <p className="forecaster-lead">
            <StatusChip status={forecast.status} label={statusLabel} />
            {readOnly ? " · Read-only" : forecast.editable ? " · Editable" : " · View only"}
            {forecast.submittedBy ? ` · Submitted by ${forecast.submittedBy.displayName}` : ""}
            {forecast.submittedAt ? ` · ${formatWhen(forecast.submittedAt)}` : ""}
          </p>
        ) : null}
      </header>

      {state === "loading" ? <FeedbackBanner kind="loading" message="Loading forecast…" /> : null}
      {state === "error" ? (
        <FeedbackBanner
          kind="error"
          message="This forecast could not be loaded."
          onRetry={() => void load()}
        />
      ) : null}

      {forecast && state !== "loading" && state !== "error" ? (
        <>
          {message ? <FeedbackBanner kind="conflict" message={message} /> : null}

          <section className="forecaster-role-tiles" data-testid="forecast-role-tiles" aria-label="Role totals">
            {forecast.roleTotals.map((tile) => (
              <div key={tile.role} className="forecaster-role-tile">
                <span className="forecaster-role-tile-label">{ROLE_LABELS[tile.role] ?? tile.role}</span>
                <span className="forecaster-role-tile-value" aria-hidden="true">
                  {tile.after}
                </span>
                <span className="forecaster-role-tile-note" aria-hidden="true">
                  Current {tile.current}
                  <span className={tile.change === 0 ? "forecaster-delta" : `forecaster-delta ${tile.change > 0 ? "is-up" : "is-down"}`}>
                    {tile.change === 0 ? "no change" : signed(tile.change)}
                  </span>
                </span>
                <span className="forecaster-sr">
                  Current {tile.current}, change {signed(tile.change)}, after {tile.after}. After includes earlier submitted
                  months in the window.
                </span>
              </div>
            ))}
          </section>

          <section className="card">
            <h2>People</h2>
            {forecast.rows.length === 0 ? (
              <FeedbackBanner kind="empty" message="No people have been added." />
            ) : (
              <div className="forecaster-table-region" tabIndex={0} role="region" aria-label="People">
                <table className="forecaster-table" data-testid="forecast-rows-table">
                  <thead>
                    <tr>
                      <th scope="col">Role</th>
                      <th scope="col">Technology</th>
                      <th scope="col">Skills</th>
                      <th scope="col" className="is-numeric">Change</th>
                      <th scope="col" className="is-numeric">Probability</th>
                      <th scope="col">Reason</th>
                      {!readOnly && forecast.editable ? <th scope="col">Actions</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {forecast.rows.map((row) => {
                      const tech = technologies.find((t) => t.id === row.technologyId);
                      return (
                        <tr key={row.id} data-testid={`forecast-row-${row.id}`}>
                          <td>{ROLE_LABELS[row.role] ?? row.role}</td>
                          <td>{tech?.name ?? row.technologyId}</td>
                          <td data-testid={`forecast-row-skills-${row.id}`}>{row.skills || "—"}</td>
                          <td className="is-numeric">{signed(row.change)}</td>
                          <td className="is-numeric">{row.probability}%</td>
                          <td>{REASON_LABELS[row.reason] ?? row.reason}</td>
                          {!readOnly && forecast.editable ? (
                            <td>
                              <div className="forecaster-row-actions">
                                <button
                                  type="button"
                                  className="secondary small"
                                  data-testid={`forecast-row-edit-${row.id}`}
                                  disabled={busy}
                                  onClick={() => startEdit(row)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="ghost danger small"
                                  data-testid={`forecast-row-remove-${row.id}`}
                                  disabled={busy}
                                  onClick={() => setRemoveTarget(row)}
                                >
                                  Remove
                                </button>
                              </div>
                            </td>
                          ) : null}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {!readOnly && forecast.editable ? (
            <section className="card" data-testid="forecast-add-section">
              <h2>{editTarget ? "Edit people" : "Add people"}</h2>
              <AddRowForm
                rowForm={rowForm}
                setRowForm={setRowForm}
                setUnsaved={setUnsaved}
                technologies={technologies}
                baselineSkills={baselineSkills}
                busy={busy}
                editing={Boolean(editTarget)}
                onAdd={() => void addRow()}
                onCancel={cancelEdit}
              />
            </section>
          ) : null}

          <section className="card">
            <h2 id="forecast-note-heading">Month note</h2>
            {readOnly || !forecast.editable ? (
              <p data-testid="forecast-note-display">{forecast.note || "—"}</p>
            ) : (
              <>
                <textarea
                  aria-labelledby="forecast-note-heading"
                  data-testid="forecast-note-input"
                  value={noteDraft}
                  maxLength={280}
                  rows={3}
                  onChange={(event) => {
                    setNoteDraft(event.target.value);
                    setUnsaved(true);
                  }}
                />
                <div className="forecaster-form-actions">
                  <button
                    type="button"
                    className="secondary"
                    data-testid="forecast-note-save"
                    disabled={busy}
                    onClick={() => void saveNote()}
                  >
                    Save note
                  </button>
                  <span className="forecaster-meta">{noteDraft.length}/280</span>
                </div>
              </>
            )}
          </section>

          {!readOnly && forecast.editable ? (
            <div className="forecaster-submit-bar">
              <button type="button" data-testid="forecast-submit" disabled={busy} onClick={() => void submitMonth()}>
                Submit month
              </button>
            </div>
          ) : null}

          {!readOnly && forecast.status === "SUBMITTED" && forecast.versionStatus === "FINAL" ? (
            <div className="forecaster-submit-bar">
              <button
                type="button"
                className="secondary"
                data-testid="forecast-revise"
                disabled={busy}
                onClick={() => void reviseMonth()}
              >
                Revise submitted month
              </button>
            </div>
          ) : null}
        </>
      ) : null}

      <ConfirmationDialog
        open={removeTarget !== null}
        title="Remove row"
        body={
          removeTarget
            ? `Remove ${ROLE_LABELS[removeTarget.role] ?? removeTarget.role} change ${removeTarget.change >= 0 ? "+" : ""}${removeTarget.change}?`
            : ""
        }
        confirmLabel="Remove"
        tone="danger"
        onConfirm={() => void removeRow()}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  );
}

function AddRowForm({
  rowForm,
  setRowForm,
  setUnsaved,
  technologies,
  baselineSkills,
  busy,
  editing,
  onAdd,
  onCancel,
}: {
  rowForm: typeof emptyRowForm;
  setRowForm: (value: typeof emptyRowForm) => void;
  setUnsaved: (value: boolean) => void;
  technologies: TechnologyView[];
  baselineSkills: Record<string, string[]>;
  busy: boolean;
  editing: boolean;
  onAdd: () => void;
  onCancel: () => void;
}) {
  const chosen = technologies.find((tech) => tech.id === rowForm.technologyId);
  const suggestions = Array.from(
    new Set([...(baselineSkills[rowForm.technologyId] ?? []), ...(chosen?.skillSuggestions ?? [])]),
  );
  return (
    <div className="forecaster-inline-form">
      <label>
        Role
        <select
          data-testid="forecast-add-role"
          value={rowForm.role}
          onChange={(event) => {
            setRowForm({ ...rowForm, role: event.target.value as typeof rowForm.role });
            setUnsaved(true);
          }}
        >
          {Object.entries(ROLE_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Technology
        <select
          data-testid="forecast-add-technology"
          value={rowForm.technologyId}
          onChange={(event) => {
            setRowForm({ ...rowForm, technologyId: event.target.value });
            setUnsaved(true);
          }}
        >
          <option value="">Choose…</option>
          {technologies.map((tech) => (
            <option key={tech.id} value={tech.id}>
              {tech.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Skills
        <input
          data-testid="forecast-add-skills"
          list="forecast-skill-suggestions"
          value={rowForm.skills}
          onChange={(event) => {
            setRowForm({ ...rowForm, skills: event.target.value });
            setUnsaved(true);
          }}
        />
        <datalist id="forecast-skill-suggestions" data-testid="forecast-skill-suggestions">
          {suggestions.map((skill) => (
            <option key={skill} value={skill} />
          ))}
        </datalist>
      </label>
      <label>
        Change
        <input
          data-testid="forecast-add-change"
          type="number"
          value={rowForm.change}
          onChange={(event) => {
            setRowForm({ ...rowForm, change: event.target.value });
            setUnsaved(true);
          }}
        />
      </label>
      <label>
        Probability
        <input
          data-testid="forecast-add-probability"
          type="number"
          min={0}
          max={100}
          value={rowForm.probability}
          onChange={(event) => {
            setRowForm({ ...rowForm, probability: event.target.value });
            setUnsaved(true);
          }}
        />
      </label>
      <label>
        Reason
        <select
          data-testid="forecast-add-reason"
          value={rowForm.reason}
          onChange={(event) => {
            setRowForm({ ...rowForm, reason: event.target.value as typeof rowForm.reason });
            setUnsaved(true);
          }}
        >
          {Object.entries(REASON_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div className="forecaster-form-actions">
        <button
          type="button"
          className={editing ? undefined : "secondary"}
          data-testid="forecast-add-row"
          disabled={busy || !rowForm.technologyId}
          onClick={onAdd}
        >
          {editing ? "Save row" : "Add row"}
        </button>
        {editing ? (
          <button type="button" className="ghost" data-testid="forecast-edit-cancel" disabled={busy} onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
    </div>
  );
}
