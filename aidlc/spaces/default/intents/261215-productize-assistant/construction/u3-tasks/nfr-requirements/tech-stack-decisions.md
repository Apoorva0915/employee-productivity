# Tech Stack Decisions — u3-tasks

**Upstream:** `technology-stack.md` (codekb), `requirements.md` (NFR3, NFR5), C2, C7, C8, functional-spec, team Code Style.

| ID | Decision | Choice | Rationale | Alternatives rejected |
|----|----------|--------|-----------|------------------------|
| NFR3.1 | Task HTTP surface | Next.js App Router Route Handlers under `/api/tasks` (C2 paths) | Brownfield REST JSON; matches contract-summary C2. | Separate task microservice — splits pilot deploy. |
| NFR3.2 | Persistence | Prisma `Task` on shared PostgreSQL | NFR2; existing POC repository patterns. | Soft-delete-only store or separate DB. |
| NFR3.3 | Overdue | Derived boolean at list/projection time (start-of-today UTC) | BR3.2 / AC2.1.2; no stored overdue status. | Nightly job rewriting status — racey and out of scope. |
| NFR3.4 | Authorization | Import U2 C7 `authorize` in every handler | NFR4 / FR4; single enforcement path. | Per-route ad-hoc owner checks only — drifts from C7. |
| NFR3.5 | C8 export | Typed in-process helpers `listTasksForUser`, `listPendingOverdue` | Contract C8 for U4/U6; same Prisma filters as HTTP. | HTTP-only access for digests — unnecessary hop in-process. |
| NFR3.6 | Validation | Zod at JSON boundaries (title, dueDate, subjectUserId) | Team Code Style. | Manual ad-hoc checks only. |
| NFR3.7 | UI | App Router pages under AppShell (U1); reportees picker via U2 API | S2/S3 screens; BR3.8. | Standalone SPA shell. |
| NFR3.8 | Tests | Vitest API/unit for CRUD, overdue, authorize deny, C8 helpers | Team Testing Posture test-after. | E2E-only — slower feedback. |
| NFR5.5 | Delivery | Embedded in the same Next.js process | unit-of-work Embedded; NFR5. | Standalone task service. |

## Stack boundary

U3 may depend on: Next.js route handlers, Prisma Task, Zod, Vitest, U2 session + `authorize` + reportees API, U1 AppShell, U7 logger, U4 banner API (host only).  
U3 must not own: auth/org schema beyond Task.userId FK, digest send, ReminderRun, Bedrock summaries, health route, AppShell chrome tokens.
