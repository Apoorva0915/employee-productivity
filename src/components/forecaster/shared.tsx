"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

export type StatusChipProps = {
  status: "SUBMITTED" | "DRAFT_ONLY" | "NOT_STARTED";
  label: string;
};

const STATUS_ICON: Record<StatusChipProps["status"], string> = {
  SUBMITTED: "✓",
  DRAFT_ONLY: "✎",
  NOT_STARTED: "○",
};

export function StatusChip({ status, label }: StatusChipProps) {
  return (
    <span className={`forecaster-chip forecaster-chip-${status.toLowerCase()}`} data-status={status}>
      <span aria-hidden="true" className="forecaster-chip-icon">
        {STATUS_ICON[status]}
      </span>
      <span>{label}</span>
    </span>
  );
}

export type ConfirmationDialogProps = {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
  confirmDisabled?: boolean;
  /** Use "danger" when confirming removes or discards something. */
  tone?: "primary" | "danger";
};

export function ConfirmationDialog({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
  children,
  confirmDisabled = false,
  tone = "primary",
}: ConfirmationDialogProps) {
  const titleId = useId();
  const bodyId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const node = dialogRef.current;
    const focusable = () =>
      Array.from(
        node?.querySelectorAll<HTMLElement>(
          "button:not([disabled]), select:not([disabled]), input:not([disabled]), a[href], textarea:not([disabled])",
        ) ?? [],
      );
    focusable()[0]?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancel();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div className="forecaster-dialog-backdrop">
      <div
        ref={dialogRef}
        className="forecaster-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
      >
        <h2 id={titleId}>{title}</h2>
        <p id={bodyId}>{body}</p>
        {children}
        <div className="forecaster-dialog-actions">
          <button type="button" className="secondary" data-testid="forecaster-dialog-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className={tone === "danger" ? "danger" : undefined}
            data-testid="forecaster-dialog-confirm"
            onClick={onConfirm}
            disabled={confirmDisabled}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export type DataTableColumn = {
  key: string;
  header: string;
  /** Right-align figures so they line up. */
  numeric?: boolean;
  /** Keep dates and names on one line. */
  short?: boolean;
  /** Give long text a readable minimum width. */
  long?: boolean;
};

function columnClass(column: DataTableColumn): string | undefined {
  if (column.numeric) return "is-numeric";
  if (column.short) return "is-short";
  if (column.long) return "is-long";
  return undefined;
}

export type DataTableProps<T> = {
  columns: DataTableColumn[];
  rows: T[];
  emptyLabel: string;
  renderCell?: (row: T, key: string) => ReactNode;
  rowKey?: (row: T, index: number) => string;
  caption?: string;
};

export function DataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  emptyLabel,
  renderCell,
  rowKey,
  caption,
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return <FeedbackBanner kind="empty" message={emptyLabel} />;
  }
  return (
    <div className="forecaster-table-region" tabIndex={0} role="region" aria-label={caption ?? "Data table"}>
      <table className="forecaster-table">
        {caption ? <caption className="forecaster-sr">{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={columnClass(column)}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={rowKey ? rowKey(row, index) : String(index)}>
              {columns.map((column) => (
                <td key={column.key} className={columnClass(column)}>
                  {renderCell ? renderCell(row, column.key) : String(row[column.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export type FeedbackBannerProps = {
  kind: "loading" | "empty" | "error" | "info" | "success" | "conflict";
  message: string;
  onRetry?: () => void;
  testId?: string;
  retryTestId?: string;
  retryLabel?: string;
};

export function FeedbackBanner({
  kind,
  message,
  onRetry,
  testId,
  retryTestId,
  retryLabel = "Retry",
}: FeedbackBannerProps) {
  const role = kind === "error" || kind === "conflict" ? "alert" : "status";
  return (
    <div
      className={`forecaster-feedback forecaster-feedback-${kind}`}
      role={role}
      data-kind={kind}
      {...(testId ? { "data-testid": testId } : {})}
    >
      {kind === "loading" ? (
        <div className="forecaster-skeleton" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      ) : null}
      <p>{message}</p>
      {kind === "error" && onRetry ? (
        <button
          type="button"
          className="secondary"
          data-testid={retryTestId ?? "forecaster-retry"}
          onClick={onRetry}
        >
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}

const ROLE_LABEL: Record<string, string> = {
  TL: "Tech Lead",
  DEV: "Developer",
  QA: "QA",
  BA: "Business Analyst",
  SM: "Scrum Master / PM",
};

export function roleLabel(role: string): string {
  return ROLE_LABEL[role] ?? role;
}

const REASON_LABEL: Record<string, string> = {
  NEW_PROJECT: "New project",
  EXISTING_ACCOUNT: "Existing account",
};

export function reasonLabel(reason: string): string {
  return REASON_LABEL[reason] ?? reason;
}

export function signed(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

export function personaLabel(persona: string): string {
  switch (persona) {
    case "PROJECT_MANAGER":
      return "Project Manager";
    case "MANAGEMENT":
      return "Management";
    case "SYSTEM_ADMIN":
      return "System Admin";
    default:
      return "No forecaster persona";
  }
}

export function formatMonth(month: string | null | undefined): string {
  if (!month) return "—";
  const [year, mon] = month.split("-").map(Number);
  if (!year || !mon) return month;
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, mon - 1, 1)),
  );
}

export function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export async function problemDetail(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    if (body && typeof body.detail === "string" && body.detail) return body.detail;
  } catch {
    // The fallback names the failure when the body is not problem details.
  }
  return fallback;
}
