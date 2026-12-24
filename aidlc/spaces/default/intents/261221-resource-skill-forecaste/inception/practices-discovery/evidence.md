# Practices Discovery Evidence

Final integration by `aidlc-pipeline-deploy-agent`. Collaborators are off, so no support-agent contributions were produced. This is a re-run of Practices Discovery for the brownfield Employee Productivity Assistant under the `feature` scope. The interview decisions below were confirmed by the person in `practices-discovery-questions.md`.

## Sources inspected

- Reverse-engineering artifacts:
  - `aidlc/spaces/default/codekb/ai-dlc/code-structure.md`
  - `aidlc/spaces/default/codekb/ai-dlc/technology-stack.md`
  - `aidlc/spaces/default/codekb/ai-dlc/dependencies.md`
  - `aidlc/spaces/default/codekb/ai-dlc/code-quality-assessment.md`
  - `aidlc/spaces/default/codekb/ai-dlc/architecture.md`
  - `aidlc/spaces/default/codekb/ai-dlc/business-overview.md`
- Affirmed baseline: `aidlc/spaces/default/memory/team.md`, `aidlc/spaces/default/memory/project.md`, and `aidlc/spaces/default/memory/org.md`
- Workflow state: `aidlc/spaces/default/intents/261221-resource-skill-forecaste/aidlc-state.md`
- Approved intent context: `ideation/approval-handoff/initiative-brief.md`, `ideation/feasibility/constraint-register.md`, `ideation/scope-definition/scope-document.md`, and `ideation/team-formation/team-assessment.md`
- Previous Practices Discovery record: `aidlc/spaces/default/intents/261215-productize-assistant/inception/practices-discovery/`
- Repository configuration: `package.json`, `tsconfig.json`, `vitest.config.ts`, `next.config.ts`, `docker-compose.yml`, `README.md`, `.gitignore`, `.gitattributes`, and `.env.example`. The local `.env` file was not read.
- Git history and branch layout
- Active scope definition: `.cursor/scopes/aidlc-feature.md`
- Completed interview: `aidlc/spaces/default/intents/261221-resource-skill-forecaste/inception/practices-discovery/practices-discovery-questions.md`

## Git history and branches

- `HEAD` is `main`, tracking `origin/main`. `origin/HEAD` also points to `origin/main`. No other local or remote branch exists.
- Current commit: `09d2b7236e0012d31eea5abf00122766dc73043f` ("Revamp the app UI into a modern minimalist layout.", 2026-12-18).
- The history is four commits from 2026-12-15 through 2026-12-18. The first set up AI-DLC and started the productivity-assistant POC. Later commits added the application, made Gemini the default narrative provider, and revamped the UI.
- There are no merge commits and no tags. Pull-request delivery is the affirmed practice, not a pattern visible in the commit graph.
- The earlier affirmed note that the default branch might still be named `master` is out of date. The live default branch is `main`.
- The working tree has uncommitted reverse-engineering updates and the current intent record. Application source was not changed during this discovery.

## Deployment and build configuration

- `package.json` is one private npm package, `employee-productivity-assistant` 0.1.0. Scripts are `dev` (`next dev`), `build` (`prisma generate && next build`), `start` (`next start`), `lint` (`next lint`), `test` (`vitest run`), `db:migrate` (`prisma migrate deploy`), `db:push` (`prisma db push`), and `postinstall` (`prisma generate`).
- `docker-compose.yml` defines only PostgreSQL, using `pgvector/pgvector:pg16` on host port 5440 and a named data volume.
- `README.md` documents local setup: copy `.env.example` to `.env`, start the database with Docker Compose, install packages, apply migrations, and run `npm run dev`.
- No GitHub Actions workflow, Dockerfile, or other CI or deployment manifest was found.
- `tsconfig.json` sets `strict: true` and maps `@/*` to `./src/*`.
- `vitest.config.ts` uses the Node environment by default and jsdom for `*.ui.test.tsx` and `*.component.test.tsx`. It has no coverage provider.
- ESLint and `eslint-config-next` are development dependencies. No ESLint configuration file and no Prettier dependency or configuration file are present.
- `.gitignore` excludes `.env` and local environment files. `.env.example` lists environment variable names only. No secret values were copied.
- Prisma migrations under `prisma/migrations/` are the schema-change path.

## Inferences from reverse engineering

| Upstream artifact | What it showed | Practice implication |
|---|---|---|
| `code-structure.md` | App Router under `src/`, domain modules under `src/lib/`, Zod at API boundaries, colocated tests, Prisma migrations | Q5 confirmed keeping this code structure for the forecaster |
| `technology-stack.md` | Next.js 15, TypeScript strict, Prisma, Vitest, ESLint, local PostgreSQL | Q3, Q4, and Q5 confirmed keeping the existing toolchain and local delivery scripts |
| `dependencies.md` | One npm package; pages depend on the shell and API; domain modules share the Prisma client | Q6 confirmed adding the forecaster inside this application rather than as a separate service |
| `code-quality-assessment.md` | 38 colocated test files, mocked external services, no coverage threshold, no project CI | Q3 and Q4 confirmed test-after Vitest with no coverage floor, and manual/local delivery |
| `architecture.md` | Modular monolith: pages and APIs ship together; Prisma is the persistence client | Q4 confirmed one local deployable, with schema changes applied through Prisma migrations locally |
| `business-overview.md` | Existing tasks, reminders, digests, summaries, and manager-to-reportee relationships; the forecaster is not present yet | Q6 confirmed that existing productivity features must keep working |

## Affirmed baseline carried forward

- Way of Working: integration branch `main`; changes reach `main` by pull request.
- Walking Skeleton: no walking-skeleton ceremony.
- Testing Posture: classic test-after with Vitest; no numeric coverage floor.
- Deployment: manual/local delivery with Docker Compose PostgreSQL and the local development server.
- Code Style: Prettier and Next.js ESLint; TypeScript strict; App Router under `src/`, domain services in `src/lib/*/`, Zod at API JSON boundaries, path alias `@/*`.
- Project mandates already affirmed: format with Prettier once Prettier is configured, and keep `next lint` green before merge once CI exists.
- `project.md` has no project-specific specialisation in the five practice sections.

## Approved intent context

- Integrate a resource and skill forecaster into the existing Employee Productivity Assistant.
- Delivery is manual and local.
- Existing productivity features must keep working.
- One person works with AI assistance.
- The audit log must record every change and cannot be edited.
- Forecast notes and other free text must not contain personal data.
- Existing employee, manager, and `pilot_admin` roles remain. Project Manager and Management are added alongside them. There is no separate forecaster login.

## Lead observations by practice area

### Way of Working

The integration branch is `main`, and changes reach it by pull request. The live branch is `main`. Although one person works with AI assistance and the history has no merge commits, Q1 confirmed that pull requests remain the way finished work reaches `main`.

### Walking Skeleton

The team does not run a walking-skeleton ceremony. The active `feature` scope declares `skeleton: on`, and `org.md` says that when practices are scope-dependent the skeleton is selected when the active scope declares `skeleton: on`. Q2 confirmed that the team skips that ceremony and builds features in the normal dependency order.

### Testing Posture

Vitest remains the test runner. Tests are colocated and mock external services. No coverage floor is configured. `org.md` says `feature` adds an 80% line-coverage floor and CI execution before merge when no posture has been affirmed. Q3 confirmed test-after with no numeric coverage floor and the existing suite kept green. The active Test Strategy is Standard. Existing productivity behavior remains covered by the current suite.

### Deployment

Delivery remains manual and local. There is no CI pipeline and no non-local environment. Q4 confirmed manual and local delivery, with schema changes applied by Prisma migrations locally. CI/CD will be added later, and no deploy cadence is affirmed yet. The org default of deploying on merge to staging is not the team practice.

### Code Style

Q5 confirmed Prettier as the formatter for TypeScript and JavaScript once it is configured. Prettier is still not installed or configured. Lint is `next lint` with `eslint-config-next`, and no root ESLint configuration file is present. TypeScript strict mode and the `@/*` alias are configured.

## Interview decisions

The person confirmed these answers in `practices-discovery-questions.md`, including the consolidated summary confirmation.

- **Q1. Way of Working.** Keep `main` as the integration branch, and land finished work on it by pull request.
- **Q2. Walking Skeleton.** No walking-skeleton ceremony. Build features in the normal dependency order.
- **Q3. Testing Posture.** Test-after. Implement each layer, then write and run its tests. Keep the existing suite green, with no numeric coverage floor.
- **Q4. Deployment.** Keep manual and local delivery. Apply schema changes with Prisma migrations locally. Add CI/CD later without affirming a deploy cadence yet.
- **Q5. Code Style.** Keep Prettier for TypeScript and JavaScript once configured, Next.js ESLint, `strict: true`, App Router under `src/`, domain services in `src/lib/*/`, and Zod at API JSON boundaries.
- **Q6. Standing project rules.** Record the approved forecaster constraints as standing project rules, alongside the existing Prettier and lint rules. Those constraints are recorded in `discovered-rules.md`.

## Settled uncertainty

- Q1 settled that a solo person with AI assistance still lands finished work on `main` by pull request.
- Q2 settled that the no-skeleton practice holds even though the active scope is `feature`, which declares `skeleton: on`.
- Q3 settled that the no-coverage-floor test-after posture holds for this feature. The org `feature` default of an 80% line-coverage floor does not apply.
- Q4 settled that manual and local delivery remains the delivery practice, and that Prisma migrations for new forecast data are applied locally. No separate local migration-check gate was affirmed.
- Q5 settled that Prettier remains the formatter for TypeScript and JavaScript once it is configured. The existing lint rule stays conditional on CI existing.
- Q6 settled that the approved forecaster constraints, including keeping existing productivity features working, local delivery, the immutable audit log, and no personal data in free text, are standing project rules.

## Unresolved uncertainty

None. The interview settled every practice question that was open before it. A deploy cadence is intentionally not affirmed until CI/CD is added later, as Q4 decided.
