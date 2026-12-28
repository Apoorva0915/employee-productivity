"use client";

import { useState } from "react";

export type TaskRow = {
  id: string;
  title: string;
  status: string;
  dueDate: string | null;
  overdue?: boolean;
};

type Props = {
  tasks: TaskRow[];
  readOnly?: boolean;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate?: (id: string, patch: { title?: string; dueDate?: string | null }) => void;
};

export function TaskList({ tasks, readOnly = false, onComplete, onDelete, onUpdate }: Props) {
  if (tasks.length === 0) {
    return (
      <p className="task-list-empty" data-testid="task-list-empty">
        No tasks yet.
      </p>
    );
  }
  return (
    <div className="task-list" data-testid="task-list">
      {tasks.map((task) => (
        <TaskRowView
          key={task.id}
          task={task}
          readOnly={readOnly}
          onComplete={onComplete}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}
    </div>
  );
}

function TaskRowView({
  task,
  readOnly,
  onComplete,
  onDelete,
  onUpdate,
}: {
  task: TaskRow;
  readOnly: boolean;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate?: (id: string, patch: { title?: string; dueDate?: string | null }) => void;
}) {
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(task.dueDate ?? "");

  const canEdit = !readOnly && task.status === "pending" && onUpdate;

  function saveEdits() {
    if (!onUpdate) return;
    onUpdate(task.id, {
      title: title.trim(),
      dueDate: dueDate || null,
    });
  }

  return (
    <div
      data-testid={`task-row-${task.id}`}
      className={`task-row${task.overdue ? " overdue" : ""}`}
    >
      <div className="task-main">
        {canEdit ? (
          <div className="task-edit-grid">
            <input
              aria-label="Task title"
              data-testid={`task-title-edit-${task.id}`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <input
              type="date"
              aria-label="Task due date"
              data-testid={`task-due-edit-${task.id}`}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        ) : (
          <span className="title task-title">{task.title}</span>
        )}
        <div className="task-meta">
          {!canEdit && task.dueDate ? (
            <span className="due task-due" data-testid={`task-due-${task.id}`}>
              due {task.dueDate}
            </span>
          ) : null}
          <span
            className={`badge badge-status${task.status === "completed" ? " badge-done" : ""}`}
            data-testid={`task-status-${task.id}`}
          >
            {task.status}
          </span>
          {task.overdue ? (
            <span data-testid={`task-overdue-${task.id}`} className="overdue-badge">
              overdue
            </span>
          ) : null}
        </div>
      </div>
      <div className="task-actions">
        {canEdit ? (
          <button type="button" className="secondary small" data-testid={`task-save-${task.id}`} onClick={saveEdits}>
            Save
          </button>
        ) : null}
        {!readOnly && task.status === "pending" ? (
          <button type="button" className="small" onClick={() => onComplete(task.id)}>
            Complete
          </button>
        ) : null}
        {!readOnly ? (
          <button type="button" className="ghost danger small" onClick={() => onDelete(task.id)}>
            Delete
          </button>
        ) : null}
      </div>
    </div>
  );
}
