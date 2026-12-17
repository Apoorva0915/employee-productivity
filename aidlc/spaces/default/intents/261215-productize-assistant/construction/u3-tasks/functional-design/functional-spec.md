# Functional Spec — u3-tasks

**Unit:** U3 `u3-tasks` (kind: service)  
**Upstream:** `unit-of-work.md`, story map, `stories.md`, `requirements.md`, `components.md`, C2, C7.  
**Stories:** US2.1–US2.2, US5.1–US5.2 (task UI + C7 calls), US3.1 (banner host).  
**Screens:** S2 employee tasks, S3 manager view (AppShell from U1).

## Scope

TaskManagement CRUD, overdue projection, empty states, tasks UI with inline edit and reportee picker (data from U2). Must call C7 `authorize` before serving another user’s tasks; mutate remains owner-only.

Does **not** own: auth/org (U2), reminder/digest logic (U4/U5), summaries (U6), shell tokens (U1).

## Derived entity view

```mermaid
erDiagram
  User ||--o{ Task : owns
```

*Text fallback:* Each Task references one User owner (User owned by u2-foundation).

## Derived rules summary

| ID | Statement |
|----|-----------|
| BR3.1–BR3.3 | Create / overdue UTC / empty list |
| BR3.4–BR3.6 | Owner edit / complete / delete |
| BR3.7–BR3.8 | C7 authorize + reportees picker |
| BR3.9 | Banner slot → U4 |

## Workflows

### WF1 — Create and list (self)

Stories: US2.1

1. Authenticated user opens `/tasks` (AppShell).
2. Create: title (+ optional dueDate) → `POST /api/tasks` → 201 pending (BR3.1).
3. List: `GET /api/tasks` (no subject) → authorize self read → tasks; empty → [] (BR3.3).
4. Overdue badge when pending and dueDate before today UTC (BR3.2).

### WF2 — Edit / complete / delete (owner)

Stories: US2.2

1. Inline edit title/dueDate → `PATCH /api/tasks/{id}` → 200 (BR3.4).
2. Complete → `POST /api/tasks/{id}/complete` → completed + completedAt (BR3.5).
3. Delete → `DELETE /api/tasks/{id}` → 204; gone from list (BR3.6).
4. Non-owner mutate → 403 via C7 mutate deny (BR3.7).

### WF3 — Manager view reportee tasks (read-only)

Stories: US5.1, US5.2

1. Manager loads picker from `GET /api/org/reportees` (U2); empty → empty state (BR3.8).
2. Select reportee → `GET /api/tasks?subjectUserId={id}` → `authorize(actor, subject, read)` (BR3.7).
3. Allowed → list with overdue rules; banner/summary views as for self where hosted.
4. Peer / non-reportee → 403; no task data (AC5.1.3 / AC5.2.1).
5. Manager cannot PATCH/complete/delete reportee tasks (view-only).

### WF4 — Reminder banner host

Stories: US3.1

1. Tasks page reserves banner region; fetches U4 in-app reminder API for authorized subject.
2. U3 does not compute digests or ReminderRun.

## State transitions — Task

```mermaid
stateDiagram-v2
  [*] --> Pending: create
  Pending --> Completed: complete (owner)
  Pending --> [*]: delete (owner)
  Completed --> [*]: delete (owner)
```

*Text fallback:* Create → pending; owner complete → completed; owner delete removes row. Overdue is display-only on pending.

## API surface (behavioural)

Align with C2: list (optional `subjectUserId`), create, patch, delete, complete. Problem details on errors. Always C7 before cross-user reads; mutate only when authorize allows (self). List responses may include a derived `overdue` boolean per C2 Task schema when pending + dueDate before today UTC (BR3.2).

**C8 export (normative in contract-summary):** `listTasksForUser(userId)`, `listPendingOverdue(userId)` for U4/U6. Callers must authorize via C7 before invoking; U3 implementations enforce ownership/subject consistency and do not allow consumers to bypass Prisma through other paths.

## Hand-offs

| Concern | Owner |
|---------|--------|
| Shell / AppShell | u1-app-shell |
| Session, authorize, reportees API | u2-foundation |
| Reminder projection / digests | u4-reminders / u5-digest-worker |
| Summaries | u6-summaries |
| **C8 task-query port** | **this Unit** exports typed task list/query helpers for U4/U6 (same authorize subject rules as C2; no direct Prisma bypass by consumers) |

## Out of scope

- Meeting summarisation / proactive agent  
- Changing digest job privilege (U5)  
- Replacing POC overdue UTC rule (keep start-of-today UTC)
