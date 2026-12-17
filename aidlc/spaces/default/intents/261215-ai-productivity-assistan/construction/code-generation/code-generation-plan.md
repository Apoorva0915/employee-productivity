# Code Generation Plan

**Scope:** Zero-Unit `poc` greenfield — Employee Productivity Assistant (tasks, reminders, summaries)  
**Methodology:** test-after (org default)  
**Test strategy:** Minimal  
**Stack:** Next.js (App Router), Node.js API routes, PostgreSQL + pgvector, LangGraph, AWS Bedrock  

## Traceability (requirement → plan steps)

| Requirement | Plan steps |
|-------------|------------|
| FR5 Auth | Scaffold, Users schema, Auth API, Auth UI, Auth tests |
| FR1 Tasks | Tasks schema, Task repository/API, Task UI, Task tests |
| FR2 Reminders | Reminder service, in-app banner, digest job + email, Reminder tests |
| FR3 Summaries | Summary service + Bedrock/LangGraph, Summary API/UI, Summary tests |
| FR4 Multi-user view | User picker toggle, scoped reads, Multi-user tests |
| NFR1 Ops | Health endpoint, structured logging, env config |
| NFR2 / NFR3 | PostgreSQL persistence; stack as constrained |

## Assumptions

Developer-named data elements needed to implement FR1–FR5 (nothing upstream named columns):

- **Step: Users schema** — table `users` with `id`, `email`, `password_hash`, `created_at` (FR5.1/FR5.2).
- **Step: Tasks schema** — table `tasks` with `id`, `user_id`, `title`, `due_date` (nullable), `status` (`pending`|`completed`), `completed_at` (nullable), `created_at`, `updated_at` (FR1.*).
- **Step: Reminder tracking** — table `reminder_runs` with `id`, `user_id`, `channel` (`in_app`|`email`), `ran_at`, `payload_summary` (FR2.*; audit of digest sends).
- Overdue = `status = pending` AND `due_date` is set AND `due_date` &lt; start of today in the server timezone (UTC for POC).
- Email digest = daily at 09:00 UTC for users with at least one pending task; content = list of pending/overdue titles.
- Daily summary = calendar day UTC; weekly = Monday 00:00 UTC through Sunday; generated on demand via API/UI.
- Viewing another user = pick from registered users list; any authenticated user may view any other user's tasks (POC, no RBAC).
- Bedrock failure = show structured counts/lists with an error banner; no narrative text.

## Implementation steps

- [x] Project structure and production configuration skeleton (Next.js App Router + TypeScript, env example for `DATABASE_URL`, `BEDROCK_*`, `SMTP_*`, `NEXTAUTH`/session secret)
- [x] Bootstrap the minimal test runner/configuration and record the exact unit-scoped command (Vitest)
- [x] Data model / database behavior — implement (Prisma or drizzle: `users`, `tasks`, `reminder_runs`; enable pgvector extension stub)
- [x] Data model / database behavior — write and run its tests after implementation
- [x] Repository / data access — implement (user + task CRUD; overdue query)
- [x] Repository / data access — write and run its tests after implementation
- [x] Business logic — implement (auth password hashing; reminder eligibility; summary aggregation; Bedrock narrative via LangGraph wrapper with fallback)
- [x] Business logic — write and run its tests after implementation
- [x] API / endpoint — implement (`/api/auth/*`, `/api/tasks`, `/api/reminders/in-app`, `/api/reminders/digest` (manual trigger for POC), `/api/summaries/daily|weekly`, `/api/users` list for picker, `/api/health`)
- [x] API / endpoint — write and run its tests after implementation
- [x] Frontend behavior — implement (register/sign-in; task list CRUD with `data-testid`; in-app reminder banner; summary pages; user-view toggle)
- [x] Frontend behavior — write and run its tests after implementation
- [x] Environment/build configuration (Dockerfile optional; `docker-compose` for Postgres; structured JSON logs; health check)
- [x] Documentation and traceability (`code-summary.md`, `traceability.json`)

## Out of scope in code

- Meeting summarisation
- Proactive prioritisation agent
- Production multi-tenant isolation / hardened auth

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "org",
  "ordering": "implement each applicable testable layer, then write and run that layer's tests.",
  "scope": "poc",
  "test_strategy": "minimal",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:97bdefa0b0dfb6681c9f98e73e805644f4626c8f85c567117b7e777775aad8b5",
  "contract_sha256": "sha256:5b658c44eb383d5747fa81753fb83939c48af9b94d9994160fbfa50ef3dd5240"
}
```
