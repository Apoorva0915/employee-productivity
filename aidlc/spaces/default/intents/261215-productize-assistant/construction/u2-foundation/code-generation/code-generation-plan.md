# Code Generation Plan — u2-foundation

**Unit:** U2 `u2-foundation` (service)  
**Methodology:** test-after (team)  
**Test strategy:** Standard (Vitest unit/API; existing suite stays green)  
**Stories:** US1.1–US1.3, US5.1–US5.2 (authz + reportees data), US6.1, US7.1 AC7.1.3  
**Contracts:** C1 Auth & Org API, C7 Authorize port

## Summary

- Unit: u2-foundation  
- Files touched (est.): ~20–30 under `src/`, `prisma/`, `.env.example`  
- Schema: User columns (role, ssoSubject, failedLoginCount, windowStartedAt, lockedUntil); new ManagerReportee model  
- Tests: session fail-closed, register/login/lockout, authorize matrix, org admin + reportees, SSO happy/fail (mocked IdP)

## Scope

Deliver the security spine on the brownfield Next.js app:

- Fail-closed `SESSION_SECRET` (remove insecure default in `src/lib/session.ts`)
- Local register/login with password ≥ 8, lockout window (BR2.6), session cookie
- OIDC SSO start/callback with same-email link (env-configured)
- Shared `authorize` module (C7) for read/mutate/admin
- Org APIs: list/assign/remove relationships; reportees list
- Auth pages (`/login`, `/register`) and pilot admin (`/admin`) using U1 shells
- Middleware/session gate that excludes `/api/health`

**Brownfield baseline:** `src/lib/session.ts`, `src/lib/auth/service.ts`, `src/app/api/auth/{register,login,logout,session}`, `src/app/login`, `src/app/register`, Prisma `User` — extend in place.

**Out of scope:** Task CRUD UI/API (U3), digests (U4/U5), summaries (U6), health/logger (U7), Cognito IaC, Redis sessions.

## Assumptions

None — every named schema field maps to entities.md / BR2.x / AC criteria.

## Implementation steps

- [x] **Step 1 — Project structure / config skeleton**  
  Confirm dirs for authorize + org modules; document OIDC env keys in `.env.example` (`OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_REDIRECT_URI`) without committing secrets. Keep `SESSION_SECRET` required in example.  
  *Traces:* NFR3.4, NFR4.1, NFR4.6, infra-spec

- [x] **Step 2 — Verify test runner**  
  Confirm unit-scoped command from `unit-test-instructions.md` is runnable; baseline `npm test` green.  
  *Traces:* NFR3.8

- [x] **Step 3 — Data model (Prisma)**  
  Extend `User`: `role` (employee|manager|pilot_admin, default employee), `ssoSubject` (optional unique), `failedLoginCount` (int default 0), `windowStartedAt` (DateTime?), `lockedUntil` (DateTime?). Make `passwordHash` optional for SSO-only. Add `ManagerReportee` (`id`, `managerId`, `reporteeId`, `createdAt`) with unique `(managerId, reporteeId)`, FKs to User, indexes. Additive migration under `prisma/migrations/`.  
  *Traces:* entities.md, BR2.6, BR2.8, BR2.13, NFR2.1–NFR2.2, AC1.2.2, AC6.1.x

- [x] **Step 4 — Data model tests (test-after)**  
  Prisma client types / migration smoke via mocked client or schema unit assertions as practical; at minimum authorize/org tests cover relationship uniqueness behaviour with mocks.  
  *Traces:* Testing Posture

- [x] **Step 5 — SessionGate fail-closed**  
  Change `src/lib/session.ts`: if `SESSION_SECRET` missing/blank, refuse session create/read (throw typed config error or return fail-closed result); remove `"default-dev-secret-..."`. Keep HttpOnly + Secure-in-production cookie flags. Include `role` on session user when available.  
  *Traces:* BR2.1, AC7.1.3, NFR4.1, NFR4.5, NFR4.11

- [x] **Step 6 — Session tests (test-after)**  
  Missing secret refuses; present secret allows.  
  *Traces:* unit-test-instructions

- [x] **Step 7 — Auth business logic (register/login/lockout)**  
  Update `src/lib/auth/service.ts`: enforce password length ≥ 8 on register; BR2.6 window algorithm on failed login; reset counters on success; support optional null passwordHash for SSO-only users on verify path.  
  *Traces:* BR2.2–BR2.6, AC1.1.x, AC1.2.x, NFR4.2–NFR4.4

- [x] **Step 8 — Auth service tests (test-after)**  
  Register validation/duplicate; login success; lockout at 5 in-window; window restart.  
  *Traces:* unit-test-instructions

- [x] **Step 9 — AuthorizePort (C7)**  
  Add `src/lib/authorize.ts` exporting `authorize({ actorUserId, targetUserId, action: "read"|"mutate"|"admin" }) => { allowed: true } | { allowed: false; reason: "unauthenticated"|"forbidden" }` per contract-summary. Implement BR2.10–BR2.13.  
  *Traces:* C7, BR2.10–BR2.13, NFR4.7–NFR4.8, AC5.x, AC6.x

- [x] **Step 10 — Authorize tests (test-after)**  
  Self allow; manager read; manager mutate deny; peer forbidden; admin role matrix.  
  *Traces:* unit-test-instructions

- [x] **Step 11 — Auth HTTP APIs**  
  Harden `register`/`login`/`logout`/`session` routes: problem details; login 429 when locked; wire SessionGate. Add `GET /api/auth/sso/start` and `GET /api/auth/sso/callback` (OIDC auth-code) with same-email link (BR2.8–BR2.9).  
  *Traces:* C1, WF1–WF4, AC1.3.x, NFR4.6, NFR4.9, NFR4.12

- [x] **Step 12 — Org HTTP APIs**  
  Implement `GET/POST /api/org/relationships`, `DELETE /api/org/relationships/{id}`, `GET /api/org/reportees` — all mutations/list call `authorize(..., "admin")` first except reportees (authenticated actor’s edges only, BR2.15).  
  *Traces:* C1, WF6–WF7, BR2.13–BR2.15, AC6.1.x, AC5.1.2

- [x] **Step 13 — API tests (test-after)**  
  Extend `api.test.ts` / colocated tests for auth + org routes (401/403/429/201/204 as applicable).  
  *Traces:* NFR1.1, NFR1.3, unit-test-instructions

- [x] **Step 14 — Middleware / session require**  
  Ensure authenticated gate for user-scoped APIs; **exclude** `/api/health` from session enforcement (U7 NFR4.2).  
  *Traces:* BR2.7, security-design, U7 hand-off

- [x] **Step 15 — Auth / admin UI**  
  Wire `/login`, `/register` into U1 AuthShell; add `/admin` for pilot_admin assign/remove/list using AppShell `showAdminNav`. SSO button → `/api/auth/sso/start`. Do not replace task picker (U3).  
  *Traces:* US1.x, US6.1, S1/S5, logical-components AuthAdminUI

- [x] **Step 16 — Frontend tests (test-after)**  
  Smoke/component tests for login/register validation messaging and admin page gated rendering where practical with Testing Library.  
  *Traces:* Testing Posture frontend layer

- [x] **Step 17 — Lint + unit-scoped + full suite**  
  Run unit-scoped vitest and `npm test`; keep green. Run `npm run lint` if config exists; else note in code-summary.  
  *Traces:* NFR3.8, NFR5.5, project Mandated lint

- [x] **Step 18 — Documentation / traceability**  
  Write `code-summary.md`, `source-manifest.json`, `traceability.json` for this Unit.  
  *Traces:* stage completion

## Story → step map

| Story / AC | Plan steps |
|------------|------------|
| AC1.1.1–AC1.1.3 | 5, 7, 11, 15 |
| AC1.2.1–AC1.2.3 | 5, 7, 11, 14 |
| AC1.3.1–AC1.3.3 | 3, 11, 15 |
| AC5.1.1–AC5.1.3 / AC5.2.1–AC5.2.2 (foundation) | 9, 10, 12 |
| AC6.1.1–AC6.1.3 | 3, 9, 12, 15 |
| AC7.1.3 | 5, 6 |
| AC7.1.1–AC7.1.2 | N/A — u7-ops |

## Explicit non-changes

- Do not rewrite U1 shell chrome tokens or U7 health/logger.  
- Do not close open `userId` on task/summary routes beyond exporting authorize for later Units (call sites in U3+). Optional: document TODO for U3 to call authorize.  
- Do not add Cognito/Secrets Manager IaC or Redis.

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
