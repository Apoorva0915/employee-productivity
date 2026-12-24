# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

We integrate on **main**. Finished work reaches `main` by **pull request**, not by direct push. One person does this integration with AI assistance and decides scope, priority, and approval. Work follows the approved dependency order: access and personas, projects and baseline, monthly forecasting, the audit log, the submission tracker and org report, the skill matcher and AI advisor, and user persona management.

- **Integration branch**: main
- **Changes reach main**: by pull request
- The repository's only local and remote branch is `main`. The earlier note that the default branch might still be named `master` no longer applies.
- The recorded history is four linear commits on `main`, with no merge commits and no release tags. The pull-request rule is the confirmed team practice; the history itself does not show pull-request merges.
- The forecaster is added inside the existing Employee Productivity Assistant. Existing productivity features stay available, as described in `business-overview.md` and `dependencies.md`.

## Walking Skeleton

We do **not** run a walking-skeleton ceremony. We build features in the normal dependency order, without requiring a thin end-to-end first slice before deeper product work.

- The interview confirmed this practice. The active `feature` scope declares `skeleton: on`, and the org default would use a skeleton ceremony when that scope flag is on. Our confirmed team practice is to skip that ceremony.
- The approved intent already sequences work by dependency, starting with access and personas. That sequence is the normal dependency order, not a walking-skeleton ceremony.

## Testing Posture

We use classic test-after, matching the existing Vitest suite.

- **Methodology**: test-after
- **Methodology evidence**: Interview Q3 chose test-after. The repository still uses colocated Vitest tests beside routes, services, and components, with mocks for Prisma, sessions, narrative providers, and email. `code-quality-assessment.md` records 38 colocated test files and no coverage provider, and `technology-stack.md` records Vitest as the test runner.
- **Ordering**: Implement each layer, then write and run that layer's tests.
- Tooling: Vitest (`npm test`, which runs `vitest run`) with Testing Library. `*.component.test.tsx` and `*.ui.test.tsx` use jsdom; other tests use the Node environment. External services stay behind injectable mocks.
- Coverage: we keep the existing suite green and set no numeric coverage floor. No coverage provider or threshold is configured. End-to-end and live-Postgres gates are not required yet.
- Regression: existing task, reminder, digest, summary, and manager-to-reportee tests remain the baseline for keeping current productivity features working while the forecaster is added.
- The org default for the `feature` scope adds an 80% line-coverage floor and CI execution before merge. The interview declined that floor and kept the no-floor, local-test posture.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

We keep **manual and local** delivery: Docker Compose for PostgreSQL, `npm run dev` for the local development server, and `npm run build` followed by `npm start` when a local production-style run is needed. We apply schema changes with Prisma migrations locally. We will add CI/CD later and do not affirm a deploy cadence yet.

- Topology: one Next.js application and one local PostgreSQL 16 database. Docker Compose runs `pgvector/pgvector:pg16` on host port 5440. There is no staging or production environment in the repository.
- Schema changes use Prisma migrations applied locally. `npm run db:migrate` applies them with `prisma migrate deploy`. `npm run build` runs `prisma generate && next build`.
- No project CI pipeline, Dockerfile, or deployment manifest is present.
- Local recovery is a manual return to an earlier commit and a locally restored database. No automated rollback path exists.
- We are not affirming staging-on-merge or continuous deployment. The deploy cadence will be chosen when CI/CD is introduced.

## Code Style

- Formatter: **Prettier** for TypeScript and JavaScript once it is configured. Prettier is still not a dependency, and no Prettier configuration is in the repository, so this is the confirmed formatter to use once it is set up.
- Linter: Next.js ESLint (`next lint` / `eslint-config-next`). Lint must stay green before merge once CI exists. ESLint and `eslint-config-next` are installed, but no ESLint configuration file is present at the repository root.
- TypeScript: keep `strict: true`.
- Structure: App Router under `src/`, domain services in `src/lib/*/`, Zod at API JSON boundaries, path alias `@/*`.
- Observed conventions to keep: named exports for domain functions, camelCase identifiers, problem-details API errors, colocated tests, and Prisma models mapped to snake_case columns.
- Forecaster pages belong under `src/app/`, forecaster route handlers under `src/app/api/`, forecaster domain modules under `src/lib/`, and forecaster data in Prisma models, following `code-structure.md` and `architecture.md`.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
