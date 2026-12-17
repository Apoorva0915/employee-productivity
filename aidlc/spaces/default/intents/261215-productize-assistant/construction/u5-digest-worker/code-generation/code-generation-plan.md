# Code Generation Plan — u5-digest-worker

**Unit:** U5 `u5-digest-worker` (service)  
**Methodology:** test-after (team)  
**Test strategy:** Standard (Vitest unit/API; existing suite stays green)  
**Stories:** US3.2 (privileged digest job entry)  
**Contracts:** C6 Digest job, C9 Digest run port (consumer)

## Summary

- Unit: u5-digest-worker  
- Files touched (est.): ~6–10 under `src/app/api/jobs`, `src/lib/jobs`  
- Schema: **none**  
- Tests: missing/wrong/unset token → 401 no C9; success → 202 `{ sent, skipped }`; C9 fail → 5xx; session alone not enough

## Scope

Add secured digest job HTTP (C6):

- `POST /api/jobs/digest` with `X-Job-Token` vs env **`DIGEST_JOB_TOKEN`** (fail closed if unset)
- Timing-safe compare; 401 problem+json on deny; **never** call C9 on deny
- On success call U4 `runDailyDigest({ triggeredAt, jobId? })` → 202 `{ sent, skipped }`
- Document host cron for 09:00 UTC; no EventBridge/IaC this release

**Brownfield baseline:** No `/api/jobs` yet; U4 already exports `runDailyDigest`; legacy session blast on U4 removed.

**Out of scope:** Email/ReminderRun (U4), Task queries (U3), browser auth (U2), summaries (U6).

## Assumptions

- Step 1 / env: add `DIGEST_JOB_TOKEN=` to `.env.example` (brought file) so pilots can configure the job; required for operable C6.

## Implementation steps

- [x] **Step 1 — Project structure / config skeleton**  
  Create `src/lib/jobs/` + `src/app/api/jobs/digest/`; add `DIGEST_JOB_TOKEN` to `.env.example`.  
  *Traces:* NFR3.1, NFR4.3, infra-spec

- [x] **Step 2 — Verify test runner**  
  Record unit-scoped command in `unit-test-instructions.md`; baseline `npm test` green.  
  *Traces:* Testing Contract

- [x] **Step 3 — Data model**  
  No Prisma changes.  
  *Traces:* NFR2.1

- [x] **Step 4 — Data model tests**  
  N/A.  
  *Traces:* Testing Posture

- [x] **Step 5 — JobTokenGate (business logic)**  
  Read env; fail closed if unset/empty; timing-safe compare to `X-Job-Token`; return deny signal.  
  *Traces:* BR5.1–BR5.2, NFR4.1–NFR4.4, NFR1.7

- [x] **Step 6 — Gate tests (test-after)**  
  Missing header; wrong token; unset env; valid token.  
  *Traces:* unit-test-instructions

- [x] **Step 7 — DigestJobInvoker + HTTP (C6)**  
  `POST` handler: gate → `runDailyDigest` → 202 or problem+json 5xx; never use session as privilege.  
  *Traces:* C6, BR5.3, BR5.5, NFR1.5–NFR1.6

- [x] **Step 8 — API tests (test-after)**  
  401 paths; 202 with mocked C9; C9 throw → 5xx; session cookie alone still 401.  
  *Traces:* AC3.2.3, NFR4.2

- [x] **Step 9 — Frontend**  
  N/A (no UI).  
  *Traces:* —

- [x] **Step 10 — Frontend tests**  
  N/A.  
  *Traces:* —

- [x] **Step 11 — Environment / docs**  
  Cron curl example in `code-summary.md`; no secrets in source.  
  *Traces:* BR5.4, cicd-pipeline

- [x] **Step 12 — Unit-scoped + full suite**  
  Unit-scoped vitest + `npm test` green.  
  *Traces:* classic floor

- [x] **Step 13 — Documentation / traceability**  
  `code-summary.md`, `source-manifest.json`, `traceability.json`.  
  *Traces:* stage completion

## Story → step map

| Story / AC | Plan steps |
|------------|------------|
| AC3.2.1 (09:00 job entry) | 7–8, 11 |
| AC3.2.2 (skip empty) | N/A → u4-reminders via C9 |
| AC3.2.3 (no employee blast) | 5–8 |

## Explicit non-changes

- Do not reimplement digest send or ReminderRun (U4).  
- Do not restore session digest blast.  
- Do not add EventBridge/CDK this release.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implement each applicable testable layer, then write and run that layer's tests before merge.",
  "scope": "classic",
  "test_strategy": "standard",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "We use classic test-after, matching the existing Vitest suite.\n\n- **Methodology**: test-after\n- **Methodology evidence**: Interview Q3 chose test-after; repo already uses colocated Vitest tests after implementation with mocks for Prisma/Bedrock/email.\n- **Ordering**: Implement each applicable testable layer, then write and run that layer's tests before merge.\n- Tooling: Vitest + Testing Library + jsdom for components; injectable mocks for external services.\n- Coverage: no numeric floor affirmed for classic; keep the existing suite green. E2E / live-Postgres gates are not required yet."
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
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
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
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
  "input_sha256": "sha256:b874daf41952a4c4f767f252cd835fbb62587a4736144bbbf8e526dcd2b36fdb",
  "contract_sha256": "sha256:b8c499e5b19a886b1cd4a76b050899b292a71d186cb598f2bae2c2f57967a4b8"
}
```
