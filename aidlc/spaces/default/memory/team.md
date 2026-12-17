# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

We standardize on **main** as the integration branch. Finished work reaches `main` by **pull request** (not direct push). The live default branch may still be named `master` until we rename it; new work targets `main` once that rename (or dual-branch transition) is done.

- **Integration branch**: main
- **Changes reach main**: by pull request

## Walking Skeleton

We do **not** run a walking-skeleton ceremony. Features proceed in normal Unit order without requiring a thin end-to-end first slice before deeper product work. (Aligns with classic scope `skeleton: off`.)

## Testing Posture

We use classic test-after, matching the existing Vitest suite.

- **Methodology**: test-after
- **Methodology evidence**: Interview Q3 chose test-after; repo already uses colocated Vitest tests after implementation with mocks for Prisma/Bedrock/email.
- **Ordering**: Implement each applicable testable layer, then write and run that layer's tests before merge.
- Tooling: Vitest + Testing Library + jsdom for components; injectable mocks for external services.
- Coverage: no numeric floor affirmed for classic; keep the existing suite green. E2E / live-Postgres gates are not required yet.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

For now we stay on **manual/local** delivery: Docker Compose for PostgreSQL, `npm run dev` / `npm run build` && `npm start`. We are **not** affirming staging-on-merge or continuous deployment yet; CI/CD cadence will be chosen when pipelines are introduced.

## Code Style

- Formatter: **Prettier** for TypeScript/JavaScript (to be added to the repo as part of productization).
- Linter: Next.js ESLint (`next lint` / `eslint-config-next`); lint must stay green before merge once CI exists.
- TypeScript: keep `strict: true`.
- Structure: App Router under `src/`, domain services in `src/lib/*/`, Zod at API JSON boundaries, path alias `@/*`.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
