# Logical Components — u4-reminders

**Upstream:** functional-spec, NFR designs, C3, C7, C8, C9.

## Component inventory

| Logical component | Responsibility | Failure domain | Blast radius | Shared resources |
|-------------------|----------------|----------------|--------------|------------------|
| ReminderRoutes | C3 HTTP: `GET /api/reminders` (+ optional cutover alias) | Reminder handlers | Banner API UX | Session, AuthorizePort, C8 |
| ReminderAuthorizeGate | Call U2 `authorize` before C8 | Authz deny | Cross-user banner reads | AuthorizePort |
| ReminderProjector | Map C8 pending/overdue → `{ taskId, title, overdue }` | Pure projection | Banner items | C8 |
| DigestRunner | C9 `runDailyDigest`: loop users, skip empty/idempotent, send, audit | Digest job | Email + ReminderRun | C8, EmailPort, Prisma |
| EmailPort | Configurable real sender; injectable for tests | Transport | Per-user send | Env credentials |
| ReminderRunStore | Persist ReminderRun after successful send; day lookup for BR4.10 | Persistence | Audit rows | PostgreSQL |
| ReminderValidation | Zod for `subjectUserId` on GET | 422 boundary | Invalid query | — |

## Isolation strategy

- **U4 ↔ U2:** Session + `authorize`; never reimplement org graph.
- **U4 ↔ U3:** Import C8 only; no Task Prisma; U3 hosts banner UI.
- **U4 ↔ U5:** Export C9; U5 owns C6 privileged HTTP / cron.
- **U4 ↔ U7:** Log via StructuredLogger; no health ownership.
- **Failure:** Authorize deny stops before C8; send fail stops before ReminderRun; per-user errors do not abort the digest loop.

## Mapping to infrastructure (later)

| Logical | Physical (this release) |
|---------|-------------------------|
| ReminderRoutes | Next.js Route Handlers under `src/app/api/reminders` |
| DigestRunner / C9 | `src/lib/reminders/service.ts` (or equivalent export) |
| EmailPort | `src/lib/email/service.ts` + env transport |
| ReminderRunStore | Prisma `ReminderRun` |
| Legacy digest HTTP | **Removed** (NFR4.4) |
| Deploy | Same Next.js process + Compose Postgres (NFR5.5) |

```mermaid
flowchart LR
  Browser --> ReminderRoutes
  ReminderRoutes --> ReminderAuthorizeGate
  ReminderAuthorizeGate --> Authz["U2 authorize"]
  ReminderRoutes --> ReminderProjector
  ReminderProjector --> C8["U3 C8"]
  U5["U5 digest worker"] --> DigestRunner
  DigestRunner --> C8
  DigestRunner --> EmailPort
  DigestRunner --> ReminderRunStore
  ReminderRunStore --> PG["PostgreSQL ReminderRun"]
```

*Text fallback:* Browser hits ReminderRoutes (authorize via U2, project via C8). U5 calls DigestRunner (C9), which uses C8, EmailPort, and ReminderRunStore on Postgres. Legacy session digest HTTP is removed.
