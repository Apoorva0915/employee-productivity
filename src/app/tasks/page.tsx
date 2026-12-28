"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { TaskList, TaskRow } from "@/components/TaskList";
import { ReminderBanner, ReminderItem } from "@/components/ReminderBanner";
import { UserPicker } from "@/components/UserPicker";
import { AppShell } from "@/components/shell";
import { useForecasterAccess } from "@/components/forecaster/useForecasterAccess";

async function defaultSignOut() {
  await fetch("/api/auth/logout", { method: "POST" });
  window.location.href = "/login";
}

export default function TasksPage() {
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [viewUserId, setViewUserId] = useState<string>("");
  const [reportees, setReportees] = useState<{ id: string; email: string }[]>([]);
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");

  const canMutate = Boolean(sessionUserId && viewUserId === sessionUserId);
  const forecasterAccess = useForecasterAccess(Boolean(sessionUserId));

  const loadSession = useCallback(async () => {
    const res = await fetch("/api/auth/session");
    const data = await res.json();
    if (!data.user) {
      window.location.href = "/login";
      return;
    }
    setSessionUserId(data.user.id);
    setViewUserId((prev) => prev || data.user.id);
  }, []);

  const loadReportees = useCallback(async () => {
    const res = await fetch("/api/org/reportees");
    if (res.ok) {
      const data = await res.json();
      setReportees(data.reportees ?? []);
    }
  }, []);

  const loadTasks = useCallback(async (uid: string) => {
    const res = await fetch(
      `/api/tasks?subjectUserId=${encodeURIComponent(uid)}`,
    );
    if (!res.ok) return;
    const data = await res.json();
    const rows: TaskRow[] = data.tasks.map(
      (t: {
        id: string;
        title: string;
        status: string;
        dueDate: string | null;
        overdue?: boolean;
      }) => ({
        id: t.id,
        title: t.title,
        status: t.status,
        dueDate: t.dueDate ? String(t.dueDate).slice(0, 10) : null,
        overdue: t.overdue === true,
      }),
    );
    setTasks(rows);
  }, []);

  const loadReminders = useCallback(async (uid: string) => {
    const res = await fetch(
      `/api/reminders?subjectUserId=${encodeURIComponent(uid)}`,
    );
    if (!res.ok) {
      setReminders([]);
      return;
    }
    const data = await res.json();
    setReminders(data.items ?? []);
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (!viewUserId) return;
    loadTasks(viewUserId);
    loadReminders(viewUserId);
    loadReportees();
  }, [viewUserId, loadTasks, loadReminders, loadReportees]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !canMutate) return;
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        dueDate: dueDate || null,
      }),
    });
    setTitle("");
    setDueDate("");
    await loadTasks(viewUserId);
    await loadReminders(viewUserId);
  }

  async function onComplete(id: string) {
    await fetch(`/api/tasks/${id}/complete`, { method: "POST" });
    await loadTasks(viewUserId);
    await loadReminders(viewUserId);
  }

  async function onDelete(id: string) {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    await loadTasks(viewUserId);
    await loadReminders(viewUserId);
  }

  async function onUpdate(
    id: string,
    patch: { title?: string; dueDate?: string | null },
  ) {
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    await loadTasks(viewUserId);
    await loadReminders(viewUserId);
  }

  if (!sessionUserId) {
    return (
      <AppShell activeNav="tasks" onSignOut={defaultSignOut} forecasterAccess={forecasterAccess}>
        <p className="loading-state">Loading…</p>
      </AppShell>
    );
  }

  return (
    <AppShell activeNav="tasks" onSignOut={defaultSignOut} forecasterAccess={forecasterAccess}>
      <div className="stack">
        <header className="page-header">
          <h1>Tasks</h1>
          <p>Create work items, clear overdue reminders, and keep your list aligned.</p>
        </header>

        <div className="toolbar">
          <UserPicker
            currentUserId={sessionUserId}
            users={reportees}
            selectedUserId={viewUserId}
            onChange={setViewUserId}
          />
        </div>

        <section data-testid="reminder-banner-host" aria-label="In-app reminders">
          <ReminderBanner items={reminders} />
        </section>

        {canMutate ? (
          <form onSubmit={onCreate} className="panel">
            <div className="form-grid task-create">
              <div className="field">
                <label htmlFor="title">New task</label>
                <input
                  id="title"
                  data-testid="task-title-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Title"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="due">Due date</label>
                <input
                  id="due"
                  type="date"
                  data-testid="task-due-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              <button type="submit" data-testid="task-create-button">
                Add task
              </button>
            </div>
          </form>
        ) : null}

        <TaskList
          tasks={tasks}
          readOnly={!canMutate}
          onComplete={onComplete}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      </div>
    </AppShell>
  );
}
