# Functional Spec — u4-reminders

**Unit:** U4 `u4-reminders` (kind: service)  
**Upstream:** `unit-of-work.md`, story map, `stories.md`, `requirements.md`, `components.md`, C3, C7, C8, C9.  
**Stories:** US3.1–US3.2; US5.1 (reminder views for authorized subject).  
**Screens:** Banner content consumed on S2 (hosted by U3); no dedicated U4 page.

## Scope

In-app reminder projection (C3), digest email construction/send with ReminderRun audit, and C9 `runDailyDigest` for U5. Must call C7 before cross-user reads; must use C8 for task data (no Prisma Task bypass).

Does **not** own: secured cron/job HTTP privilege (U5), Task CRUD (U3), auth/org (U2), summaries (U6).

## Derived entity view

```mermaid
erDiagram
  User ||--o{ ReminderRun : has
  Task ||..o{ InAppReminderItem : projects
```

*Text fallback:* ReminderRun belongs to User; in-app items are projections from Task via C8, not stored rows.

## Derived rules summary

| ID | Statement |
|----|-----------|
| BR4.1–BR4.4 | Session + C7 + empty items + overdue via C8 |
| BR4.5–BR4.6 | Skip zero-pending; real email |
| BR4.7–BR4.8 | No employee blast; C9 for U5 |
| BR4.9 | Audit hygiene |

## Workflows

### WF1 — In-app reminder projection (self / manager)

Stories: US3.1, US5.1

1. Authenticated client requests `GET /api/reminders` (optional `subjectUserId`).
2. Session required (BR4.1) → missing session yields 401 problem+json (C3).
3. `authorize(actor, subject, read)` (BR4.2); denied → 403 problem+json; no items.
4. Allowed → C8 `listTasksForUser` / `listPendingOverdue` → `{ items: [{ taskId, title, overdue }] }` (BR4.4).
5. Empty → `{ items: [] }` (BR4.3); U3 banner host hides banner (AC3.1.2).

### WF2 — Daily digest send (invoked by U5)

Stories: US3.2

1. U5 privileged worker calls C9 `runDailyDigest({ triggeredAt, jobId? })` after its own auth (BR4.8).
2. For each user: if no pending tasks → skip (BR4.5 / AC3.2.2).
3. If a ReminderRun(email) already exists for that user on the same UTC day as `triggeredAt` → skip send (BR4.10).
4. Else send real email with pending titles (BR4.6) and create `ReminderRun` (channel email, payloadSummary titles) (BR4.9).
5. Return aggregate `{ sent, skipped }` (C9).
6. Employees must not reach this blast via open session HTTP (BR4.7 / AC3.2.3).

### WF3 — Legacy POC digest HTTP (retirement)

Brownfield `POST /api/reminders/digest` currently allows any authenticated session to email all users. Productization decision: **remove the route** (or return 403 for session callers) so only U5’s secured entry can trigger digests via C9; keep send logic in the U4 library only (BR4.7).

## State — ReminderRun

```mermaid
stateDiagram-v2
  [*] --> Recorded: digest email sent
  Recorded --> [*]
```

*Text fallback:* ReminderRun is append-only audit; created on successful send path for users with pending tasks. No in-app ReminderRun required for banner projection.

## API surface (behavioural)

**C3:** `GET /api/reminders?subjectUserId=` — align POC `/api/reminders/in-app` to contract path or keep alias while implementing C3 shape (`taskId`, `title`, `overdue`; not open `userId`).

**C9 export:** `runDailyDigest(ctx) => Result<{ sent, skipped }, DigestError>` — normative for U5.

## Hand-offs

| Concern | Owner |
|---------|--------|
| Banner host UI | u3-tasks |
| Session + authorize | u2-foundation |
| Task pending/overdue queries | u3-tasks (C8) |
| Secured 09:00 UTC job entry | u5-digest-worker |
| **C3 + C9 + ReminderRun + email send** | **this Unit** |

## Out of scope

- Meeting summarisation / proactive agent  
- Changing Task overdue UTC rule (reuse u3/C8 semantics)  
- Cognito/IaC for mail; use env mail config for pilot
