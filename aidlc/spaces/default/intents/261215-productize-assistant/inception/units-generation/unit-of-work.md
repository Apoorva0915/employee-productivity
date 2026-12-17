# Unit of Work

**Upstream:** `components.md` (components), `decisions.md` (decisions), `requirements.md` (requirements), `stories.md` (stories), refined `mockups.md` / `interaction-spec.md`.  
**Plan:** Capability verticals · balanced · hybrid digest worker · shell + feature UI · one Foundation Unit · parallel-friendly DAG [Q1–Q6; Plan Approve].

## Unit index

| Unit ID | Directory | Kind | Complexity | Deploy |
|---------|-----------|------|------------|--------|
| U1 | u1-app-shell | ui | S | Embedded in Next.js monolith |
| U2 | u2-foundation | service | L | Embedded (auth APIs + screens) |
| U3 | u3-tasks | service | M | Embedded |
| U4 | u4-reminders | service | M | Embedded |
| U5 | u5-digest-worker | service | S | Separately runnable worker (hybrid) |
| U6 | u6-summaries | service | M | Embedded |
| U7 | u7-ops | service | S | Embedded |

## U1 — u1-app-shell

- **Kind:** ui  
- **Description:** Shared App Router chrome for light enterprise theme, layout, nav, and accessibility baseline used by feature screens.  
- **Boundaries:** Owns global CSS tokens, shell layout, nav links placeholders; does **not** own auth/task/summary business logic or domain entities.  
- **Responsibilities:** Deliver mockup shell (header, content width, theme tokens, WCAG AA baseline for chrome); screens S1–S5 consume this shell.  
- **Components:** WebApp (shell portion).  
- **Deployment:** Embedded in the Next.js app.  
- **Complexity:** S  
- **Notes:** Feature Units add their pages under this chrome; no standalone runtime.

## U2 — u2-foundation

- **Kind:** service  
- **Description:** Security spine — IdentityAuth, AccessControl, OrgHierarchy — plus auth and pilot-admin screens.  
- **Boundaries:** Owns User, ManagerReportee; session/SSO/lockout; allow/deny policy API used by other Units. Owns `/login`, `/register`, SSO callback UI, and pilot admin assign UI (S1, S5).  
- **Responsibilities:** Local register/login with lockout; SSO + same-email link; AccessControl for self/manager/peer; org assign/remove; fail-closed SESSION_SECRET.  
- **Components:** IdentityAuth, AccessControl, OrgHierarchy; WebApp auth/admin screens.  
- **Deployment:** Embedded.  
- **Complexity:** L  
- **Notes:** Other Units must call AccessControl for user-scoped data; no open `userId` override.

## U3 — u3-tasks

- **Kind:** service  
- **Description:** TaskManagement CRUD with pending/overdue list and manager reportee viewing.  
- **Boundaries:** Owns Task entity and `/tasks` experience (S2, S3) including inline edit and header picker (picker data from Foundation relationships).  
- **Responsibilities:** Create/list/edit/complete/delete; overdue UTC rules; empty states; authorize via AccessControl.  
- **Components:** TaskManagement; WebApp tasks screens.  
- **Deployment:** Embedded.  
- **Complexity:** M  
- **Notes:** Manager view is read of reportee tasks per FR4.1 / US5.1 (view-only ACs).

## U4 — u4-reminders

- **Kind:** service  
- **Description:** In-app reminders and digest email construction/send with ReminderRun audit (monolith).  
- **Boundaries:** Owns ReminderRun; reminder banner data API; email send path used by the worker. Does **not** own the secured cron entrypoint (U5).  
- **Responsibilities:** In-app reminder projection (S2 banner); build/send digest payload; record ReminderRun.  
- **Components:** ReminderDigest (interactive + send library).  
- **Deployment:** Embedded.  
- **Complexity:** M  
- **Notes:** Real email path required; console-only not sufficient for digests.

## U5 — u5-digest-worker

- **Kind:** service  
- **Description:** Separately runnable secured job that triggers daily digests at 09:00 UTC.  
- **Boundaries:** Owns job auth and schedule entrypoint; calls U4 to send; forbids non-privileged callers.  
- **Responsibilities:** Secured digest job; no blast send for normal employees (US3.2).  
- **Components:** ReminderDigest job entrypoint (worker packaging).  
- **Deployment:** Separately runnable worker (same codebase, distinct process/entry).  
- **Complexity:** S  
- **Notes:** Hybrid deploy choice [Q3 B]; scheduler may be OS cron or platform timer hitting this entry.

## U6 — u6-summaries

- **Kind:** service  
- **Description:** Daily/weekly WorkSummary with Bedrock narrative and graceful fallback.  
- **Boundaries:** Owns summary APIs and S4 screens; task data only via TaskManagement + AccessControl (no ad-hoc shared-DB bypass).  
- **Responsibilities:** Counts + narrative; Bedrock failure → counts + error banner.  
- **Components:** WorkSummary; WebApp summary screens.  
- **Deployment:** Embedded.  
- **Complexity:** M  

## U7 — u7-ops

- **Kind:** service  
- **Description:** OpsFoundation — health check and structured logging conventions.  
- **Boundaries:** Owns GET `/api/health` (DB flag); logging helper conventions. Does not own SESSION_SECRET fail-closed (U2).  
- **Responsibilities:** Pilot operability (US7.1 health/logs).  
- **Components:** OpsFoundation.  
- **Deployment:** Embedded.  
- **Complexity:** S  
- **Notes:** Independent of feature Units for parallel Construction.
