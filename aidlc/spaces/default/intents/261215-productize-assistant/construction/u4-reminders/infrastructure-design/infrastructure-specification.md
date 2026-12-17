# Infrastructure Specification — u4-reminders

**Upstream:** `logical-components.md`, `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `functional-spec.md`, `components.md` (ReminderService / digests), C3, C7, C8, C9, NFR5.  
**Stance:** Reminders/digest library is **embedded** in the Next.js monolith; this Unit adds **no** required new cloud services for the pilot. Maps performance-design (GET/send budgets), security-design (C7 before C8; remove blast HTTP), and scalability-design (shared Postgres ReminderRun) onto Compose + Next.js + env SMTP.

## Deployment

| Facet | Choice | Rationale |
|-------|--------|-----------|
| Compute model | Same Node.js / Next.js 15 process | Embedded; NFR5.5 |
| Reminder HTTP | In-process Route Handlers `GET /api/reminders` (C3) | NFR3.1 |
| Cutover alias | Optional temporary `/api/reminders/in-app` **must** use the same session + C7 + `subjectUserId` path as C3 — never open `userId` | NFR4.1–NFR4.3; review finding |
| Digest entry | C9 `runDailyDigest` in-process for U5 only | NFR4.4–NFR4.5; **remove** `POST /api/reminders/digest` |
| Networking | Existing app HTTP ingress | No dedicated reminder LB |
| Data plane | Existing Compose PostgreSQL | NFR2.1; Prisma `ReminderRun` |
| Email | Env-backed SMTP (or equivalent) via EmailPort | BR4.6 / NFR4.7; `.env` SMTP_* |
| Environments | Single local/pilot | Team Deployment: manual/local |
| IaC | None required this release | AWS packaging out of scope (NFR5) |
| Secrets | Host env / `.env` (never committed): `DATABASE_URL`, `SESSION_SECRET` (U2), `SMTP_HOST` / `SMTP_PORT` / `SMTP_FROM` / `SMTP_USER` / `SMTP_PASS` | NFR4.7 |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---------|------|---------------|-------|
| Next.js app process | Hosts ReminderRoutes, DigestRunner/C9, EmailPort, ReminderRunStore | `npm run dev` / `npm start` | Same as other Units |
| PostgreSQL 16 (Compose) | ReminderRun audit; day-idempotency lookups | `docker-compose.yml`; Prisma ReminderRun | Shared DB |
| SMTP (local/dev) | Real digest delivery path | e.g. MailHog/`SMTP_*` in `.env.example` | Console-only insufficient (BR4.6) |
| (none new in AWS) | — | — | No SES mandate, SQS, or separate reminder service for pilot |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|-----------------|------------|----------------|-----------------|
| Compose Postgres | Platform / app (existing) | u2–u7 | U4 owns ReminderRun writes |
| Prisma client / pool | App shared lib | ReminderRoutes + DigestRunner | Singleton |
| AuthorizePort | u2-foundation | ReminderAuthorizeGate | Import-only before C8 |
| Session cookie | u2-foundation | ReminderRoutes | 401 without session |
| C8 task helpers | u3-tasks | ReminderProjector / DigestRunner | No Task Prisma in U4 |
| C9 export | u4-reminders | u5-digest-worker | Trusted in-process after U5 privilege |
| Process stdout/stderr | Host OS | U7 StructuredLogger | Aggregate digest logs; no title spam |
