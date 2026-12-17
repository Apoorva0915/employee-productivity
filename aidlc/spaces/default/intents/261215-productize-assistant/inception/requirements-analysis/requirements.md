# Requirements Analysis

## Intent analysis

Evolve the existing Employee Productivity Assistant POC into a full product for internal employees and managers: secure authentication (local accounts plus SSO), role-based multi-user visibility (manager/lead → reportees), complete task CRUD including edit, scheduled email digests, and continued daily/weekly AI-assisted summaries — with foundation-level AWS production hardening (secrets, health/logs, secure defaults) while deploy remains manual/local per affirmed practices. Success = both a small-team daily pilot and a leadership-ready demo story. [desc] [Q1–Q7]

Brownfield baseline: `aidlc/spaces/default/codekb/ai-dlc/` and prior POC intent `261215-ai-productivity-assistan`.

## Functional requirements

### FR1 — Task management

The system shall let an authenticated user manage their pending tasks in the application UI.

- **FR1.1** The user shall create a task with at least a title and optional due date. [desc]
- **FR1.2** The user shall edit (title and due date), complete, and delete their own tasks. [Q3]
- **FR1.3** The user shall see their tasks in a list that surfaces pending and overdue items. [desc]

### FR2 — Reminders

The system shall remind users about pending activities both in the app and by email digest.

- **FR2.1** When the user opens the app, they shall see in-app reminders for pending/due tasks. [desc]
- **FR2.2** The system shall send a scheduled email/digest of pending activities on a defined cadence (not only a manual API trigger). [Q3]

### FR3 — Work summaries

The system shall generate daily and weekly work summaries for the user (self or, when authorized, a reportee).

- **FR3.1** A summary shall include completed tasks, still-pending tasks, and an overdue count for the period. [desc]
- **FR3.2** A summary shall include a short AI-written narrative via AWS Bedrock (LangGraph as applicable), with structured fallback when Bedrock fails. [desc]

### FR4 — Multi-user visibility (RBAC)

The system shall support manager/lead visibility into reportees’ work, replacing open POC cross-user access.

- **FR4.1** A user with the manager/lead role shall view reportees’ tasks (and related reminders/summaries views as for self). [Q2]
- **FR4.2** A non-manager shall not view or mutate another user’s tasks except via the manager→reportee relationship. [Q2]
- **FR4.3** Access to any user-scoped data shall require a valid authenticated identity (no anonymous multi-user access). [Q1] [Q2]

### FR5 — Authentication

The system shall authenticate users with hardened local accounts and SSO in the same release.

- **FR5.1** A user shall register and sign in with email and password under a hardened local policy (secure session secret required, no insecure defaults, password policy, basic rate limiting / lockout). [Q1]
- **FR5.2** A user shall also be able to sign in via SSO (OIDC/SAML or Cognito Hosted UI equivalent) in addition to local auth. [Q1]
- **FR5.3** Task, reminder, and summary data shall be associated with the authenticated user identity after either auth path. [Q1]

## Non-functional requirements

### NFR1 — Operability (foundation)

The product shall expose a health check and structured application logs suitable for a single-environment / pilot deploy. [Q6]

### NFR2 — Data persistence

Task, reminder, user, and relationship (manager/reportee) data shall be stored in PostgreSQL. [desc]

### NFR3 — Technology constraints

The stack shall remain Next.js, Node.js, PostgreSQL, pgvector, LangGraph, and AWS Bedrock, extended as needed for SSO (e.g. Cognito / OIDC). [desc] [Q1]

### NFR4 — Security foundation

Secrets shall come from environment / secrets configuration (no hardcoded credentials; no SESSION_SECRET fallback). Authz checks shall enforce FR4 on every user-scoped API. Digest triggers shall not allow arbitrary users to email all users. [Q6] [Q2]

### NFR5 — Delivery posture

Deploy remains manual/local for this release (Docker Compose Postgres + app process), consistent with affirmed team practices; CI/CD and staging-on-merge are not required yet. [Q6] [team-practices]

## Constraints

- Workflow plan is `classic` (Standard depth / Standard test strategy).
- Affirmed practices: integration branch `main` via PR; test-after; Prettier + Next lint once configured; no walking-skeleton ceremony.
- Full multi-tenant org isolation, CI/CD, staging, and edge/WAF production packaging are out of this release’s hardening choice (Q6 A).

## Assumptions

- Manager/reportee mapping can be modeled as a first-class relationship (e.g. `reports_to` / team lead assignment) seeded or administered for the pilot. [assumption] [Q2]
- SSO provider (Cognito or generic OIDC) credentials will be available in the pilot environment; exact IdP choice can be fixed in design. [assumption] [Q1]
- Scheduled digests may run via a documented cron/worker or platform scheduler hitting a secured job endpoint; exact scheduler is a design decision. [assumption] [Q3]
- Email may still use SMTP or a managed mail API; console mock is unacceptable as the only production path for scheduled digests. [assumption] [Q3]
- pgvector remains available for future retrieval even if this release’s AI narrative stays Bedrock-first. [assumption]

## Out of scope

- Meeting summarisation and action-item extraction from meetings. [Q4]
- Proactive prioritisation agent that suggests what to work on next. [Q5]
- Full AWS production packaging (CI/CD, staging env, monitoring/alarms, WAF/HTTPS edge) beyond foundation hardening. [Q6]
- Open “any user views any user” POC visibility model. [Q2]

## Open questions

- Exact SSO IdP (Cognito Hosted UI vs enterprise OIDC/SAML) — resolve in design / NFR design.
- Digest schedule (time of day / timezone) and who may invoke the job endpoint — resolve in design.
- How managers are assigned reportees in the pilot (admin UI vs seed/config) — resolve in design / user stories.
