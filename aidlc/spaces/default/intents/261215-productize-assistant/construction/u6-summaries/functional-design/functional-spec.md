# Functional Spec — u6-summaries

**Unit:** U6 `u6-summaries` (kind: service)  
**Upstream:** `unit-of-work.md`, story map, `stories.md`, `requirements.md`, `components.md`, C4, C7, C8.  
**Stories:** US4.1; US5.1 (summary views for authorized subject).  
**Screens:** S4 daily/weekly summary pages under AppShell.

## Scope

Daily and weekly WorkSummary HTTP (C4) with counts + optional Bedrock narrative and graceful fallback. Must call C7 before cross-user reads; must use C8 for task data (no Prisma Task bypass). Align brownfield open `userId` routes to C4 `subjectUserId` and C4 Summary schema (`completedCount`, `pendingCount`, `overdueCount`, `narrative`, `bedrockError`).

Does **not** own: Task CRUD (U3), digests (U4/U5), auth/org (U2), health/logger (U7), AWS account/Bedrock quota ops.

## Derived entity view

```mermaid
erDiagram
  User ||..o{ WorkSummary : projects
  Task ||..o{ WorkSummary : aggregates
```

*Text fallback:* WorkSummary is a non-persisted projection per User over Task via C8, plus optional Bedrock narrative.

## Derived rules summary

| ID | Statement |
|----|-----------|
| BR6.1–BR6.2 | Session + C7 before C8 |
| BR6.3–BR6.4 | Zero counts OK; C8 overdue |
| BR6.5–BR6.7 | Bedrock fallback; subjectUserId; env secrets |

## Workflows

### WF1 — Daily summary (self / manager)

Stories: US4.1, US5.1

1. Authenticated client requests `GET /api/summaries/daily` (optional `subjectUserId`).
2. Session required (BR6.1) → missing → 401 problem+json.
3. `authorize(actor, subject, read)` (BR6.2); denied → 403; no payload.
4. Allowed → C8 task lists for subject → compute completed/pending/overdue for **daily** UTC window (BR6.4).
5. Attempt Bedrock narrative (BR6.5); on failure set `bedrockError: true`, keep counts.
6. Return 200 C4 Summary JSON (zeros allowed — BR6.3).

### WF2 — Weekly summary (self / manager)

Stories: US4.1, US5.1

Same as WF1 with **weekly** UTC window on `GET /api/summaries/weekly`.

### WF3 — S4 UI consume

Stories: US4.1

1. Daily/weekly pages under AppShell call C4 with current subject (`subjectUserId` when manager views reportee).
2. Render counts; show narrative when present; show fixed error banner when `bedrockError` (AC4.1.3).
3. Empty window shows zeros / empty state, not an error page (BR6.3).

## State — WorkSummary

```mermaid
stateDiagram-v2
  [*] --> Aggregated: counts ready
  Aggregated --> WithNarrative: Bedrock OK
  Aggregated --> Degraded: Bedrock fail
  WithNarrative --> [*]
  Degraded --> [*]
```

*Text fallback:* After aggregation, either attach narrative or mark bedrockError; both remain HTTP 200 for authorized callers.

## API surface (behavioural)

**C4:**  
- `GET /api/summaries/daily?subjectUserId=`  
- `GET /api/summaries/weekly?subjectUserId=`  

Response (normative): `{ completedCount, pendingCount, overdueCount, narrative?, bedrockError? }` (C4). Brownfield may temporarily wrap as `{ summary: … }` during cutover if UI needs it; productize toward flat C4 shape or document alias in codegen plan.

Replace open `userId` query with `subjectUserId` (BR6.6).

## Hand-offs

| Concern | Owner |
|---------|--------|
| AppShell / nav to S4 | u1-app-shell |
| Session + authorize | u2-foundation |
| Task queries / overdue | u3-tasks (C8) |
| Bedrock env credentials | Ops / host `.env` (U6 consumes) |
| Digests | u4 / u5 |
