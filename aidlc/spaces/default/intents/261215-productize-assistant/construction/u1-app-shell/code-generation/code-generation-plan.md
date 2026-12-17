# Code Generation Plan — u1-app-shell

**Unit:** U1 `u1-app-shell` (ui)  
**Methodology:** test-after (team)  
**Test strategy:** Standard (5–8 tests per shell component; existing suite stays green)  
**Stories (chrome):** US1.1–US1.3, US2.1–US2.2, US4.1, US6.1 — shell only; feature logic deferred to U2/U3/U6  
**Contracts:** C10 `AppShell` (+ AuthShell slim variant per NFR design)

## Scope

Replace POC dark theme with light-enterprise tokens; add AppShell / AuthShell composition (C10 slots); wire root/feature pages to use shell chrome without owning auth/task domain logic.

**Out of scope:** Prettier package install (optional follow-up; affirm when configured), SSO/auth APIs, task CRUD, admin assign, removing POC UserPicker open-user list (U2/U3).

## Implementation steps

- [x] **Step 1 — Verify test runner**  
  Confirm `npx vitest run src/components/shell` (or equivalent path after Step 3) is runnable after files exist; baseline: `npm test` currently green.  
  *Traces:* NFR3.8

- [x] **Step 2 — Light theme tokens in `src/app/globals.css`**  
  Update `:root` to mockup light values (`--bg` `#F5F7FA`, `--surface` `#FFFFFF`, `--text` `#1A2332`, `--muted` `#5B6B7C`, `--accent` `#2563EB`, `--border` `#D8DEE6`, plus `--warn`/`--danger`/`--ok` AA on white). Adjust `body`, `.card`, inputs, banners, buttons for light surfaces (no FOUC to dark). Keep utility classes used by existing pages working.  
  *Traces:* NFR3.2, NFR3.6, mockups Q1

- [x] **Step 3 — Shell components under `src/components/shell/`**  
  Add (no `@/lib` domain imports):  
  - `ThemeRoot.tsx` (optional thin wrapper / document that tokens live on `:root`)  
  - `SkipLink.tsx` — first focusable; `data-testid="shell-skip-link"`  
  - `BrandMark.tsx` — “Productivity Assistant”; `data-testid="shell-brand"`  
  - `PrimaryNav.tsx` — Tasks, Daily summary, Weekly summary, Admin if `showAdminNav`; `aria-current`; `data-testid="shell-nav"`  
  - `SessionActions.tsx` — Sign out button calling `onSignOut`; `data-testid="shell-sign-out"`  
  - `ViewingPickerSlot.tsx` — renders children only; `data-testid="shell-viewing-slot"`  
  - `AppHeader.tsx` — brand + nav + slot + session  
  - `AppMain.tsx` — `main` landmark `id="main-content"`; max-width ~960px  
  - `AppShell.tsx` — C10 slots `headerNav` / `viewingPicker` / `main` (children); props `showAdminNav`, `activeNav`, `onSignOut`  
  - `AuthShell.tsx` — slim chrome: brand + centered ~400px main; no nav/picker/sign-out  
  - `index.ts` — public exports for C10 consumers  
  *Traces:* C10, functional-spec WF1–WF4, frontend-components, NFR3.4, NFR4.1–NFR4.6

- [x] **Step 4 — Wire App Router layouts/pages**  
  - Update `src/app/layout.tsx` metadata title if needed; ensure `globals.css` import remains.  
  - Wrap authenticated pages (`tasks`, `summaries/*`) with `AppShell` (placeholder `onSignOut` → existing logout API if present, else stub linking to `/api/auth/logout` or `/login` clear — do not invent session crypto). Pass `viewingPicker` slot as existing `UserPicker` **only as temporary host** until U2/U3 replace options (document TODO for U3); prefer leaving picker inside page main if wiring is cleaner — **preferred:** keep UserPicker in page body for this Unit; leave `viewingPicker` empty so U1 does not expand open-user switcher into chrome (NFR4.2).  
  - Wrap `login` / `register` with `AuthShell`.  
  - Add primary nav links matching routes: `/tasks`, `/summaries/daily`, `/summaries/weekly`; Admin link hidden until U2 supplies `showAdminNav` (default false).  
  *Traces:* US1.x / US2.x / US4.1 shell; NFR4.4

- [x] **Step 5 — Unit tests (test-after)**  
  Colocated `*.component.test.tsx` under `src/components/shell/` per `unit-test-instructions.md` (5–8 tests per primary component: AppShell, AuthShell, PrimaryNav, SkipLink).  
  *Traces:* NFR3.8, Testing Posture

- [x] **Step 6 — Import isolation check**  
  Add a small Vitest (or eslint) assertion that shell entry files do not import `@/lib/auth`, `@/lib/tasks`, Prisma, Bedrock.  
  *Traces:* NFR3.4

- [x] **Step 7 — Lint + unit-scoped tests green**  
  Run `npm run lint` and the unit-scoped vitest command from `unit-test-instructions.md`; fix failures. Full `npm test` should remain green.  
  *Traces:* NFR3.9, NFR5.1

## Story → step map

| Story | Shell plan steps |
|-------|------------------|
| US1.1–US1.3 | Steps 2–4 (AuthShell) |
| US2.1–US2.2 | Steps 2–4 (AppShell + nav) |
| US4.1 | Steps 2–4 (nav to summaries) |
| US6.1 | Step 4 (`showAdminNav` prop reserved; link hidden until U2) |

## Explicit non-changes

- Do not modify `.env`, `.env.example`, Prisma schema, or auth services in this Unit.  
- Do not add Tailwind or CSS-in-JS.  
- Do not implement Prettier config unless required to keep lint green (prefer document in code-summary if skipped).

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
