# Domain Design Questions

Brownfield: evolve POC modules (`Auth Service`, `Task Repository`, `Reminder Service`, `Summary Service`, etc. in `codekb/.../component-inventory.md`) into product building blocks for auth+SSO, manager→reportee RBAC, task edit, scheduled digests, and foundation health/logs.

## Q1. [Architecture] How should we decompose the product relative to the POC inventory?

We need clear owning components for new concerns (SSO, RBAC, relationships, secured digests) without over-splitting a Next.js monolith.

A. **Extend POC names** — grow Auth, Task, Reminder, Summary in place; add only a thin `OrgRelationship` for manager↔reportee
B. **Product building blocks** — `IdentityAuth`, `AccessControl`, `OrgHierarchy`, `TaskManagement`, `ReminderDigest`, `WorkSummary`, `OpsFoundation` (map/refactor POC modules into these)
C. **Minimal delta** — keep Task/Reminder/Summary as today; add only `AccessControl` (policy + relationships) and harden Auth in place
X. Other (please specify)

[Answer]: B

## Q2. [Architecture] Who owns “can actor A see/mutate user B’s work?”

Stories require managers view-only for reportees; peers get 403; APIs must enforce this on every user-scoped call.

A. **`AccessControl` component** — Task/Reminder/Summary call it for allow/deny; no open `userId` override
B. **Inside `TaskManagement` (and peers)** — each service encodes manager/self checks itself
C. **HTTP middleware only** — route layer resolves target user; domain services assume “already authorized”
X. Other (please specify)

[Answer]: A

## Q3. [Architecture] Which component owns the manager↔reportee relationship entity?

Pilot admin assigns reportees (US6.1); authz evaluates the same rules whether seeded or UI-assigned.

A. **`OrgHierarchy`** (or equivalent) owns `ManagerReportee` / reports-to; AccessControl reads it
B. **`IdentityAuth` / User model** — `reportsTo` (or similar) lives on User; AccessControl reads User
C. **`AccessControl` owns relationships** as part of its policy data (no separate org component)
X. Other (please specify)

[Answer]: A

## Q4. [Architecture] How should local auth and SSO sit as building blocks?

Release needs hardened local register/login (lockout) **and** SSO, with same-email linking to one identity (US1.x).

A. **Single `IdentityAuth`** owns local credentials, lockout, session bind, and SSO adapter(s)
B. **`IdentityAuth` (local+session) + `SsoBridge`** — SSO callback/linking is a separate component that depends on IdentityAuth
C. **Session binder only in-app** — treat IdP (e.g. Cognito) as the primary identity store; local password is a thin secondary path inside the same binder
X. Other (please specify)

[Answer]: A

## Q5. [Architecture] Where does the daily digest job live?

Digest runs daily 09:00 UTC, real email path, and must forbid arbitrary users from triggering a blast send (US3.2).

A. **Inside `ReminderDigest`** — same component owns in-app reminders, email digests, `ReminderRun`, and the secured job entrypoint
B. **Separate `DigestScheduler` / job component** — owns cron/secured trigger; calls ReminderDigest to build/send
C. **Keep Reminder as today** — only add job-auth middleware on the existing digest API (no new component)
X. Other (please specify)

[Answer]: A

## Q6. [Design] Is the App Router UI a domain catalogue component?

Refined mockups define screens (auth, tasks with picker, summaries, admin assign). Domain Design catalogues *code you write with business logic*.

A. **Yes — `WebApp` (or AppShell) component** — owns presentation flows and calls domain components via APIs; listed in the catalogue with no entities
B. **No — presentation only** — catalogue stays domain/services; UI is noted as consumer, not a component row
X. Other (please specify)

[Answer]: A
