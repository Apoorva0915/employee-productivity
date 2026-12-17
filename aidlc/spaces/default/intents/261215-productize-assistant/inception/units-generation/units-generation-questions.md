# Units Generation Questions

Group Domain Design components (IdentityAuth, AccessControl, OrgHierarchy, TaskManagement, ReminderDigest, WorkSummary, OpsFoundation, WebApp) into implementable Units. Topology only — Delivery Planning will choose build order. Walking skeleton is off (team practice).

## Q1. [Architecture] Unit boundary strategy?

How should we slice the productization work into Units?

A. **By capability vertical** — e.g. Identity & access, Tasks, Reminders & digests, Summaries, Org admin, Ops, UI shell — each Unit delivers a vertical slice of domain + its APIs
B. **By domain component** — roughly one Unit per catalogue component (finer; more Units)
C. **Coarse product packages** — few Units: Foundation (auth+RBAC+org+ops), Core work (tasks+reminders+summaries), Web UI
X. Other (please specify)

[Answer]: A

## Q2. [Architecture] Granularity preference?

A. **Coarse** — prefer fewer, larger Units (faster handoff, less contract surface)
B. **Balanced** — mid-size Units that can be reviewed independently without micro-slicing
C. **Fine** — smaller Units for maximum parallel Construction later
X. Other (please specify)

[Answer]: B

## Q3. [Architecture] Deployment model for these Units?

All Units still ship in the existing Next.js + Postgres app; this chooses how we *label* deployability for Construction.

A. **Monolithic deploy** — one runnable app; Units are work packages that merge into the same deployable (`service`/`ui` kinds as appropriate)
B. **Hybrid** — most Units embedded in the monolith; isolate digest job as a separately runnable worker Unit later
C. **Independent deploy intent** — design Units as if they could become separate services (even if we ship one process this release)
X. Other (please specify)

[Answer]: B

## Q4. [Design] How should WebApp (screens from mockups) map to Units?

Screens: login/register/SSO, tasks + picker, summaries, pilot admin assign.

A. **One `ui` Unit** — WebApp screens/theme in a dedicated UI Unit that depends on backend Units
B. **UI with each capability** — each vertical Unit includes its own pages/components (no separate UI Unit)
C. **Shell + feature UI** — thin AppShell/`ui` Unit for chrome/theme/nav; feature screens live in capability Units
X. Other (please specify)

[Answer]: C

## Q5. [Architecture] How to package IdentityAuth, AccessControl, and OrgHierarchy?

They form the security spine (FR4/FR5); AccessControl depends on both Identity and Org.

A. **One Foundation Unit** — IdentityAuth + AccessControl + OrgHierarchy together (strong cohesion for RBAC)
B. **Identity Unit + Access Unit** — IdentityAuth alone; AccessControl + OrgHierarchy together
C. **Three Units** — one per component (max parallelism, more contracts)
X. Other (please specify)

[Answer]: A

## Q6. [Architecture] Parallelism between independent Units?

A. **Allow parallel sets** — DAG may have Units with empty mutual deps so Construction can fan out later
B. **Prefer a linear chain** — minimize parallel edges even when components could be independent (simpler solo Construction)
X. Other (please specify)

[Answer]: A

## Plan Approval

Proposed Units (capability verticals, balanced, hybrid digest worker, shell + feature UI, one Foundation Unit, parallel-friendly DAG):

| ID | Directory | Kind | Scope |
|----|-----------|------|-------|
| U1 | u1-app-shell | ui | Light theme, layout, nav chrome (mockup shell) |
| U2 | u2-foundation | service | IdentityAuth + AccessControl + OrgHierarchy; login/register/SSO + pilot admin assign screens |
| U3 | u3-tasks | service | TaskManagement; tasks UI with picker + inline edit |
| U4 | u4-reminders | service | In-app ReminderDigest + email send + ReminderRun (in monolith) |
| U5 | u5-digest-worker | service | Secured daily digest job entrypoint (separately runnable worker) |
| U6 | u6-summaries | service | WorkSummary + daily/weekly summary screens |
| U7 | u7-ops | service | OpsFoundation health + structured logging conventions |

Dependency topology (not a build order): U2→U1; U3→U1,U2; U4→U2,U3; U5→U4; U6→U1,U2,U3; U7 independent. Parallel sets possible (e.g. U1∥U7; after U2/U3, U4∥U6).

[Answer]: Approve Plan
