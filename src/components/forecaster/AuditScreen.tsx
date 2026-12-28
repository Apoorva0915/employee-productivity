"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AiLogEntry, AuditAction } from "@/lib/forecaster/types";
import { DataTable, FeedbackBanner, formatMonth, formatWhen, StatusChip } from "./shared";

type AuditRow = {
  id: string;
  at: string;
  actorUserId: string;
  action: AuditAction;
  projectId: string | null;
  month: string | null;
  line: string | null;
  before: unknown;
  after: unknown;
  [key: string]: unknown;
};

type AiRow = AiLogEntry & { [key: string]: unknown };

type NamedUser = {
  id: string;
  displayName: string;
  ownedProjects: Array<{ id: string; name: string }>;
};

const ACTION_LABEL: Record<AuditAction, string> = {
  ROW_ADD: "Add row",
  ROW_EDIT: "Edit row",
  ROW_REMOVE: "Remove row",
  NOTE_SAVE: "Save note",
  SUBMIT: "Submit",
  REVISE: "Revise",
  PERSONA_CHANGE: "Persona change",
  OWNERSHIP_REASSIGN: "Reassign",
};

const DECISION_LABEL: Record<AiLogEntry["decision"], string> = {
  PENDING_REVIEW: "Pending review",
  ACCEPTED: "Accepted",
  ACCEPTED_WITH_EDITS: "Accepted with edits",
  REJECTED: "Rejected",
  UNAVAILABLE: "Unavailable",
};

function showValue(value: unknown): string {
  if (value == null) return "—";
  if (typeof value === "string") return value || "—";
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return "—";
    return entries.map(([key, item]) => `${key}: ${typeof item === "string" ? item : JSON.stringify(item)}`).join(" · ");
  }
  return String(value);
}

const PREVIEW_LENGTH = 140;

/** Long prompts and outputs stay one readable block until someone asks for the rest. */
function LongText({ text }: { text: string }) {
  if (text.length <= PREVIEW_LENGTH) return <span className="forecaster-wrap">{text}</span>;
  return (
    <details className="forecaster-long">
      <summary>
        <span className="forecaster-long-preview">{text.slice(0, PREVIEW_LENGTH).trimEnd()}… </span>
        <span className="forecaster-long-toggle" />
      </summary>
      <span className="forecaster-wrap">{text}</span>
    </details>
  );
}

function dayStart(day: string): string {
  return new Date(`${day}T00:00:00+05:30`).toISOString();
}

function dayEnd(day: string): string {
  return new Date(`${day}T23:59:59.999+05:30`).toISOString();
}

export function AuditScreen() {
  const [tab, setTab] = useState<"audit" | "ai">("audit");
  const [projectId, setProjectId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [aiPage, setAiPage] = useState(1);
  const [audit, setAudit] = useState<AuditRow[]>([]);
  const [ai, setAi] = useState<AiRow[]>([]);
  const [auditMore, setAuditMore] = useState(false);
  const [aiMore, setAiMore] = useState(false);
  const [auditState, setAuditState] = useState<"loading" | "ready" | "error">("loading");
  const [aiState, setAiState] = useState<"loading" | "ready" | "error">("loading");
  const [users, setUsers] = useState<NamedUser[]>([]);

  const loadAudit = useCallback(async () => {
    setAuditState("loading");
    const params = new URLSearchParams({ page: String(page), pageSize: "50" });
    if (projectId) params.set("projectId", projectId);
    if (from) params.set("from", dayStart(from));
    if (to) params.set("to", dayEnd(to));
    try {
      const res = await fetch(`/api/forecaster/audit?${params.toString()}`);
      if (res.status === 401) {
        window.location.href = "/login?next=%2Faudit";
        return;
      }
      if (!res.ok) {
        setAuditState("error");
        return;
      }
      const body = await res.json();
      setAudit(body.entries ?? []);
      setAuditMore(Boolean(body.hasMore));
      setAuditState("ready");
    } catch {
      setAuditState("error");
    }
  }, [from, page, projectId, to]);

  const loadAi = useCallback(async () => {
    setAiState("loading");
    const params = new URLSearchParams({ page: String(aiPage), pageSize: "50" });
    try {
      const res = await fetch(`/api/forecaster/ai-log?${params.toString()}`);
      if (res.status === 401) {
        window.location.href = "/login?next=%2Faudit";
        return;
      }
      if (!res.ok) {
        setAiState("error");
        return;
      }
      const body = await res.json();
      setAi(body.entries ?? []);
      setAiMore(Boolean(body.hasMore));
      setAiState("ready");
    } catch {
      setAiState("error");
    }
  }, [aiPage]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/forecaster/users")
      .then(async (res) => (res.ok ? res.json() : { users: [] }))
      .then((body) => {
        if (!cancelled) setUsers(body.users ?? []);
      })
      .catch(() => {
        if (!cancelled) setUsers([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (tab === "audit") void loadAudit();
  }, [tab, loadAudit]);

  useEffect(() => {
    if (tab === "ai") void loadAi();
  }, [tab, loadAi]);

  const names = useMemo(() => {
    const map = new Map<string, string>();
    for (const user of users) map.set(user.id, user.displayName);
    return map;
  }, [users]);

  const projects = useMemo(() => {
    const map = new Map<string, string>();
    for (const user of users) {
      for (const project of user.ownedProjects) map.set(project.id, project.name);
    }
    for (const entry of audit) {
      if (entry.projectId && !map.has(entry.projectId)) map.set(entry.projectId, entry.projectId);
    }
    return Array.from(map.entries());
  }, [audit, users]);

  function who(id: string) {
    return names.get(id) ?? id;
  }

  function projectName(id: string | null) {
    if (!id) return "—";
    return projects.find(([project]) => project === id)?.[1] ?? id;
  }

  function auditValue(value: unknown) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      const record = value as Record<string, unknown>;
      if (typeof record.ownerUserId === "string") return who(record.ownerUserId);
      if (typeof record.persona === "string") {
        if (record.persona === "PROJECT_MANAGER") return "Project Manager";
        if (record.persona === "MANAGEMENT") return "Management";
        if (record.persona === "SYSTEM_ADMIN") return "System Admin";
        if (record.persona === "NONE") return "No forecaster persona";
      }
    }
    return showValue(value);
  }

  return (
    <div className="stack">
      <header className="page-header">
        <h1>Audit &amp; AI log</h1>
        <p>Insert-only. Forecast changes, persona changes, ownership reassignment, and advisor runs.</p>
      </header>
      <div className="forecaster-tabs" role="tablist" aria-label="Log views">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "audit"}
          data-testid="audit-tab-audit"
          className="forecaster-tab"
          onClick={() => setTab("audit")}
        >
          Audit trail
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "ai"}
          data-testid="audit-tab-ai"
          className="forecaster-tab"
          onClick={() => setTab("ai")}
        >
          AI log
        </button>
      </div>

      {tab === "audit" ? (
        <section className="card" role="tabpanel" aria-label="Audit trail">
          <div className="forecaster-filters">
            <label className="forecaster-field">
              Project
              <select
                data-testid="audit-filter-project"
                value={projectId}
                onChange={(event) => {
                  setPage(1);
                  setProjectId(event.target.value);
                }}
              >
                <option value="">All</option>
                {projects.map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="forecaster-field">
              From
              <input
                type="date"
                data-testid="audit-filter-from"
                value={from}
                onChange={(event) => {
                  setPage(1);
                  setFrom(event.target.value);
                }}
              />
            </label>
            <label className="forecaster-field">
              To
              <input
                type="date"
                data-testid="audit-filter-to"
                value={to}
                onChange={(event) => {
                  setPage(1);
                  setTo(event.target.value);
                }}
              />
            </label>
            <button
              type="button"
              className="secondary"
              data-testid="audit-clear-filters"
              onClick={() => {
                setProjectId("");
                setFrom("");
                setTo("");
                setPage(1);
              }}
            >
              Clear filters
            </button>
          </div>
          {auditState === "loading" ? <FeedbackBanner kind="loading" message="Loading audit trail…" /> : null}
          {auditState === "error" ? (
            <FeedbackBanner
              kind="error"
              message="The audit trail could not be loaded."
              onRetry={() => void loadAudit()}
              retryTestId="audit-retry"
            />
          ) : null}
          {auditState === "ready" ? (
            <>
              <DataTable
                caption="Audit trail"
                emptyLabel="No audit rows match these filters."
                rows={audit}
                rowKey={(row) => row.id}
                columns={[
                  { key: "at", header: "When", short: true },
                  { key: "who", header: "Who", short: true },
                  { key: "action", header: "Action", short: true },
                  { key: "project", header: "Project", short: true },
                  { key: "month", header: "Month", short: true },
                  { key: "line", header: "Line" },
                  { key: "before", header: "Before", long: true },
                  { key: "after", header: "After", long: true },
                ]}
                renderCell={(row, key) => {
                  if (key === "at") return formatWhen(row.at);
                  if (key === "who") return who(row.actorUserId);
                  if (key === "action") {
                    if (row.action === "SUBMIT") return <StatusChip status="SUBMITTED" label={ACTION_LABEL[row.action]} />;
                    return ACTION_LABEL[row.action] ?? row.action;
                  }
                  if (key === "project") return projectName(row.projectId);
                  if (key === "month") return formatMonth(row.month);
                  if (key === "line") return row.line || "—";
                  if (key === "before") return <LongText text={auditValue(row.before)} />;
                  return <LongText text={auditValue(row.after)} />;
                }}
              />
              <Pager page={page} hasMore={auditMore} onPage={setPage} />
            </>
          ) : null}
        </section>
      ) : (
        <section className="card" role="tabpanel" aria-label="AI log">
          {aiState === "loading" ? <FeedbackBanner kind="loading" message="Loading AI log…" /> : null}
          {aiState === "error" ? (
            <FeedbackBanner
              kind="error"
              message="The AI log could not be loaded."
              onRetry={() => void loadAi()}
              retryTestId="audit-ai-retry"
            />
          ) : null}
          {aiState === "ready" ? (
            <>
              <DataTable
                caption="AI log"
                emptyLabel="No advisor runs have been recorded."
                rows={ai}
                rowKey={(row) => row.id}
                columns={[
                  { key: "at", header: "When", short: true },
                  { key: "who", header: "Who", short: true },
                  { key: "model", header: "Model", short: true },
                  { key: "decision", header: "Decision", short: true },
                  { key: "prompt", header: "Prompt", long: true },
                  { key: "tools", header: "Tool calls", long: true },
                  { key: "output", header: "Output", long: true },
                ]}
                renderCell={(row, key) => {
                  if (key === "at") return formatWhen(row.at);
                  if (key === "who") return who(row.userId);
                  if (key === "model") return row.model;
                  if (key === "decision") return DECISION_LABEL[row.decision] ?? row.decision;
                  if (key === "prompt") return <LongText text={row.prompt} />;
                  if (key === "tools") return <LongText text={showValue(row.toolCalls)} />;
                  return <LongText text={row.output || "—"} />;
                }}
              />
              <Pager page={aiPage} hasMore={aiMore} onPage={setAiPage} />
            </>
          ) : null}
        </section>
      )}
    </div>
  );
}

function Pager({ page, hasMore, onPage }: { page: number; hasMore: boolean; onPage: (page: number) => void }) {
  if (page === 1 && !hasMore) return null;
  return (
    <div className="forecaster-pager">
      <button
        type="button"
        className="secondary"
        data-testid="audit-page-prev"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        Previous
      </button>
      <span>Page {page}</span>
      <button
        type="button"
        className="secondary"
        data-testid="audit-page-next"
        disabled={!hasMore}
        onClick={() => onPage(page + 1)}
      >
        Next
      </button>
    </div>
  );
}
