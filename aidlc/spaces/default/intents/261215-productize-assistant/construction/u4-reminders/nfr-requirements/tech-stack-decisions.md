# Tech Stack Decisions — u4-reminders

**Upstream:** `technology-stack.md` (codekb), `requirements.md` (NFR3, NFR5), C3, C7, C8, C9, functional-spec, team Code Style.

| ID | Decision | Choice | Rationale | Alternatives rejected |
|----|----------|--------|-----------|------------------------|
| NFR3.1 | In-app reminder HTTP | Next.js App Router Route Handler aligning to C3 `GET /api/reminders` (alias POC `/api/reminders/in-app` during cutover if needed) | Contract C3; brownfield REST JSON. | Separate reminder microservice. |
| NFR3.2 | Task reads | U3 C8 helpers only (`listTasksForUser` / `listPendingOverdue`) | Contract + BR4.4; no Task Prisma bypass. | Direct Prisma Task in U4. |
| NFR3.3 | Authorization | Import U2 C7 `authorize` on reminder GET | NFR4 / FR4; same path as U3. | Ad-hoc owner checks. |
| NFR3.4 | Digest orchestration | Typed in-process C9 `runDailyDigest` for U5 | Contract Q4 library; U5 owns privileged HTTP. | Open session POST blast (POC) — violates NFR4. |
| NFR3.5 | Legacy digest HTTP | Remove route or hard-403 for session callers | BR4.7 / AC3.2.3. | Keep open authenticated blast. |
| NFR3.6 | Audit persistence | Prisma `ReminderRun` on shared PostgreSQL | NFR2; existing POC model. | Separate audit store. |
| NFR3.7 | Email transport | Real configurable sender (env-backed); injectable `EmailSender` for tests | BR4.6; current mock-only path insufficient for productization. | Console-only forever. |
| NFR3.8 | Idempotency | ReminderRun(email) existence check per user + UTC calendar day of `triggeredAt` | BR4.10 / C9 best-effort; no distributed lock. | Always re-send on retry. |
| NFR3.9 | Validation | Zod at HTTP JSON boundaries (`subjectUserId`) | Team Code Style. | Manual checks only. |
| NFR3.10 | Tests | Vitest unit/API for projection, authorize deny, skip-empty, idempotency, C9 aggregate | Team Testing Posture test-after. | E2E-only. |
| NFR5.5 | Delivery | Embedded in the same Next.js process; U5 calls C9 in-process | unit-of-work Embedded; NFR5. | Standalone reminder worker service. |

## Stack boundary

U4 may depend on: Next.js route handlers, Prisma ReminderRun, Zod, Vitest, U2 session + `authorize`, U3 C8 helpers, U7 logger, configurable email transport.  
U4 must not own: Task CRUD, job/cron HTTP privilege, auth/org schema, Bedrock summaries, health route, AppShell chrome, banner host UI (U3 hosts).
