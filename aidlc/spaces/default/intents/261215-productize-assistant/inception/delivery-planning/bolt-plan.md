# Bolt Plan

A **Bolt** is one build pass over a piece of the work that ends in something that runs. Sequence uses a **mix** heuristic [Q1 D]: risk-first for foundation/SSO, then value-first for tasks vs summaries; light WSJF [Q2 B]; bundled Units [Q3 B]; parallel where the DAG allows [Q4 B]. Walking skeleton ceremony is **off** (team practice).

**Upstream:** requirements, stories, mockups, components, unit-of-work, unit-of-work-dependency, unit-of-work-story-map, contract-summary, team-practices.

## Sequence overview

| Order | Bolt | Units | Parallel peers | Notes |
|-------|------|-------|----------------|-------|
| 1 | B1 Security spine | u1-app-shell, u2-foundation | B5 (ops) may run alongside | Risk-first auth/RBAC/SSO |
| 2 | B2 Tasks | u3-tasks | — | Value: task edit + list |
| 3a | B3 Reminders & digests | u4-reminders, u5-digest-worker | B4 | After B2 |
| 3b | B4 Summaries | u6-summaries | B3 | After B2 |
| 4 | B5 Ops foundation | u7-ops | Eligible from start with B1 | Health/logs |

Runtime Construction still walks the Unit DAG; this plan is the economic path and DoD packaging.

---

## B1 — Security spine

- **Units:** `u1-app-shell`, `u2-foundation`
- **Walking skeleton:** No (ceremony off)
- **Definition of Done:** Light theme shell renders; register/login/lockout; SSO path wired (or blocked only on missing IdP with clear fail); AccessControl deny for peers; pilot admin can assign reportees; Vitest for foundation green; contracts C1/C7/C10 shapes respected
- **Confidence hypothesis:** Auth + RBAC (including manager 403 and same-email SSO link) hold under the story ACs — our top worry [Q6 A]
- **Expected demo:** Sign in locally; fail lockout after 5; manager sees only reportees; peer gets 403 on another user’s tasks API

## B2 — Tasks

- **Units:** `u3-tasks`
- **Definition of Done:** Create/list/edit/complete/delete; overdue UTC; picker for reportees; inline edit per mockups; authorize via C7
- **Confidence hypothesis:** Employees can keep an accurate task list; managers can view reportee tasks without open POC visibility
- **Expected demo:** Create/edit/complete a task; switch Viewing to a reportee; empty states

## B3 — Reminders & digests

- **Units:** `u4-reminders`, `u5-digest-worker`
- **Definition of Done:** In-app reminder banner; `runDailyDigest` + ReminderRun; privileged `/api/jobs/digest` (C6) rejects end-user sessions; real email path configured or explicitly gated on SMTP [Q5 B]
- **Confidence hypothesis:** Digests cannot blast-send for normal users; pending users get one daily email when SMTP is available
- **Expected demo:** Banner with pending items; job token succeeds; user session on job route gets 403

## B4 — Summaries

- **Units:** `u6-summaries`
- **Definition of Done:** Daily/weekly counts; Bedrock narrative or structured fallback (no hard fail); authorize subject; task data via C8 only
- **Confidence hypothesis:** Summaries remain useful when Bedrock is down or quota-limited [Q5 C]
- **Expected demo:** Daily summary with counts; simulated Bedrock failure shows banner + counts

## B5 — Ops foundation

- **Units:** `u7-ops`
- **Definition of Done:** `GET /api/health` returns status + DB flag; structured JSON logging helper in use on touched paths
- **Confidence hypothesis:** Pilot operators can tell if the app and DB are up
- **Expected demo:** Health JSON with database true/false against Compose Postgres
