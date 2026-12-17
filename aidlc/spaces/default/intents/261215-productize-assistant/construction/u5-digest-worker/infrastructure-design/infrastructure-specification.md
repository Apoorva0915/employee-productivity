# Infrastructure Specification — u5-digest-worker

**Upstream:** `logical-components.md`, `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `functional-spec.md`, `components.md` (ReminderDigest job), C6, C9, NFR5.  
**Stance:** Digest job edge is **HTTP in the same Next.js codebase** (optional separate process later). No new AWS IaC this release. Maps security-design (`DIGEST_JOB_TOKEN`, 401 deny) and performance-design (thin gate) onto Compose + Next.js + host cron.

## Deployment

| Facet | Choice | Rationale |
|-------|--------|-----------|
| Compute model | Same Node.js / Next.js 15 process (hybrid: separately runnable entry optional) | unit-of-work; NFR5.5 |
| Job HTTP | Route Handler `POST /api/jobs/digest` (C6) | NFR3.1 |
| Schedule | Host cron / Task Scheduler → HTTP with `X-Job-Token` at **09:00 UTC** | BR5.4; U5 owns entry not OS cron IaC |
| Networking | Existing app HTTP ingress | No dedicated job LB |
| Data plane | None in U5; U4 ReminderRun via C9 | NFR2.1 |
| Environments | Single local/pilot | Team Deployment: manual/local |
| IaC | None required this release | No EventBridge/Lambda this pilot |
| Secrets | Host env / `.env` (never committed): **`DIGEST_JOB_TOKEN`**, plus U4 SMTP / `DATABASE_URL` for C9 side effects | NFR4.3 |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---------|------|---------------|-------|
| Next.js app process | Hosts DigestJobRoute / JobTokenGate / Invoker | `npm run dev` / `npm start` | Same as other Units |
| Host cron | Triggers C6 daily 09:00 UTC | Operator-owned crontab / Task Scheduler | Passes `X-Job-Token` |
| PostgreSQL 16 (Compose) | ReminderRun via U4 C9 | `docker-compose.yml` | U5 does not own schema |
| SMTP / mail (via U4) | Digest delivery | Env `SMTP_*` | Owned by U4 |
| (none new in AWS IaC) | — | — | No CDK for EventBridge this release |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|-----------------|------------|----------------|-----------------|
| Compose Postgres | Platform / app | u2–u7 | U5 does not query; U4 C9 writes ReminderRun |
| C9 `runDailyDigest` | u4-reminders | u5-digest-worker | In-process after job token |
| SMTP env | Host / ops | U4 EmailPort | U5 does not send mail directly |
| `DIGEST_JOB_TOKEN` | Host / ops | JobTokenGate | Never in source |
| Process stdout/stderr | Host OS | U7 StructuredLogger | Deny/success/fail; no token |
