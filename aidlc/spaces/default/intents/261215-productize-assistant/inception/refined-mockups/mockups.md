# Refined Mockups

**Decisions:** Light enterprise theme [Q1 B] · Inline task edit [Q2 A] · Top-of-page reportee picker [Q3 A] · WCAG 2.1 AA [Q4 A]  
**Baseline:** Existing Next.js App Router screens; no Ideation wireframes (classic).  
**Upstream:** `requirements.md` (requirements) and `stories.md` drive the screen inventory (auth, tasks, RBAC picker, summaries, admin).

## Visual direction

Replace POC dark tokens with a light enterprise palette:

| Token | Role | Suggested value |
|-------|------|-----------------|
| `--bg` | Page background | `#F5F7FA` |
| `--surface` | Cards / panels | `#FFFFFF` |
| `--text` | Primary text | `#1A2332` |
| `--muted` | Secondary text | `#5B6B7C` |
| `--accent` | Links / primary actions | `#2563EB` |
| `--border` | Dividers | `#D8DEE6` |
| `--warn` / `--danger` / `--ok` | Status | amber / red / green (AA contrast on white) |

Layout: max content width ~960px for manager views; auth pages centered ~400px.

## Screen inventory (ASCII layouts)

### S1 — Login / Register / SSO (`/login`, `/register`)

```
+----------------------------------+
|  Productivity Assistant          |
|  [ Email          ]              |
|  [ Password       ]              |
|  [ Sign in ]                     |
|  ---- or ----                    |
|  [ Continue with SSO ]           |
|  Link: Create account            |
+----------------------------------+
```

States: loading (button busy), error (inline alert), lockout message after 5 fails.

### S2 — Tasks (`/tasks`) — Employee

```
+----------------------------------------------------------+
| Logo   Tasks   Summaries   [ Viewing: Me v ]   [Sign out]|
+----------------------------------------------------------+
| Reminder banner (pending/overdue) or hidden if empty     |
+----------------------------------------------------------+
| + New task  [Title........] [Due date] [Add]             |
+----------------------------------------------------------+
| [ ] Title ............ Due  Overdue?  [Edit] [Done] [Del]|
|     (inline edit mode: Title input | Due input | Save/Cancel)
+----------------------------------------------------------+
| Empty: "No tasks yet — create one above."                |
+----------------------------------------------------------+
```

### S3 — Tasks as Manager (same route, picker ≠ Me)

```
| Viewing: [ Alex Chen (reportee) v ]   (read/edit per policy)|
| Banner: "You are viewing Alex's tasks"                       |
| Same list; empty reportees: "No reportees assigned."         |
```

### S4 — Daily / Weekly summaries

```
| Period title | counts: Completed | Pending | Overdue     |
| Narrative card OR Bedrock error banner (counts still show)|
| Zero activity: counts 0/0/0, no narrative                  |
```

### S5 — Pilot Admin — relationships (minimal)

```
| Assign reportee: [Manager v] [Employee v] [Assign]        |
| Table: Manager | Reportee | [Remove]                        |
```

## Story → screen map

| Story | Screens |
|-------|---------|
| US1.1–US1.3 | S1 |
| US2.1–US2.2, US3.1 | S2 |
| US3.2 | (no dedicated UI; ops/email) |
| US4.1 | S4 |
| US5.1–US5.2 | S2/S3 |
| US6.1 | S5 |
| US7.1 | (ops; health not a primary nav screen) |
