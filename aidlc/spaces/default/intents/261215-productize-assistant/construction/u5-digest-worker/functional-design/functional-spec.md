# Functional Spec — u5-digest-worker

**Unit:** U5 `u5-digest-worker` (kind: service)  
**Upstream:** `unit-of-work.md`, story map, `stories.md`, `requirements.md`, `components.md`, C6, C9.  
**Stories:** US3.2 (scheduled email digest — privileged entry).  
**Screens:** None (no UI in this Unit).

## Scope

Secured digest job entrypoint (C6) that validates a service job token and calls U4 C9 `runDailyDigest`. Separately runnable packaging (same codebase, distinct process/entry optional) for the 09:00 UTC daily schedule.

Does **not** own: ReminderRun / email SMTP implementation (U4), Task queries (U3), auth/org for browsers (U2), in-app reminder GET (U4 C3), summaries (U6).

## Derived entity view

```mermaid
erDiagram
  DigestJobInvocation ||..|| ReminderRun : "triggers via C9 (U4 owns rows)"
```

*Text fallback:* U5 has no stored entities; a privileged invocation calls U4 which may create ReminderRun rows.

## Derived rules summary

| ID | Statement |
|----|-----------|
| BR5.1–BR5.2 | Job token required; from env |
| BR5.3 | Delegate to C9 |
| BR5.4–BR5.5 | 09:00 UTC intent; no session blast |

## Workflows

### WF1 — Privileged daily digest job

Stories: US3.2

1. External scheduler (cron / operator) `POST /api/jobs/digest` with `X-Job-Token` (C6).
2. U5 compares token to env secret (BR5.1–BR5.2). Missing/wrong → 401/403 problem+json; **no** C9 call.
3. End-user session **without** job token → 403; no blast (AC3.2.3 / BR5.5).
4. Token OK → call C9 `runDailyDigest({ triggeredAt, jobId? })` (BR5.3).
5. U4 applies skip-empty / UTC-day idempotency / send / ReminderRun (owned by u4-reminders C9); returns `{ sent, skipped }`.
6. U5 responds **202** with `{ sent, skipped }` (C6). Hard C9 failure → problem+json (5xx) without partial silent success claims beyond what C9 returned.

### WF2 — Schedule wiring (ops)

Stories: US3.2 / AC3.2.1

1. Ops configures host cron (or equivalent) for **09:00 UTC** daily to hit C6 with the job token (BR5.4).
2. U5 does not require an in-process timer this release if HTTP+cron is used; CLI-only entry is out unless Delivery Planning chooses it (contract open Q noted: prefer HTTP job for pilot).

## State — DigestJobInvocation (transient)

```mermaid
stateDiagram-v2
  [*] --> Unauthorized: bad or missing token
  [*] --> Accepted: token OK
  Unauthorized --> [*]
  Accepted --> Completed: C9 returned counts
  Accepted --> Failed: C9 hard error
  Completed --> [*]
  Failed --> [*]
```

*Text fallback:* After auth, the job either completes with sent/skipped counts or fails with problem details; no durable U5 job table this release.

## API surface (behavioural)

**C6:** `POST /api/jobs/digest`  
- Security: `X-Job-Token` (apiKey header)  
- Success: `202` `{ sent: integer, skipped: integer }`  
- Errors: `401` / `403` problem+json  

**C9 consumer:** import `runDailyDigest` from U4; do not duplicate send loop.

## Hand-offs

| Concern | Owner |
|---------|--------|
| Email send + ReminderRun + skip/idempotency | u4-reminders (C9) |
| Task pending data | u3-tasks (via U4/C8) |
| Browser session auth | u2-foundation (not used for privilege) |
| Cron / 09:00 UTC schedule host | Ops |
| **Job token gate + C6 HTTP** | **this Unit** |

## Out of scope

- Rebuilding digest email content or ReminderRun schema  
- Employee-callable digest routes  
- Multi-region HA for the worker  
- Meeting summarisation / proactive agent
