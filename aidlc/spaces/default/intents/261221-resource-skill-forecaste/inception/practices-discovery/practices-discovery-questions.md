# Practices Discovery Questions

Evidence from Reverse Engineering and the repository suggests answers where noted. These answers become the team's standing practices.

## Q1. [Delivery] Where does finished work land?

The repository's only branch is `main`. The current team practice is that finished work reaches `main` by pull request.

A. Keep `main` as the integration branch, and land finished work on it by pull request.
B. Keep `main` as the integration branch, and allow direct push.
C. Use a different integration branch.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Keep `main` as the integration branch, and land finished work on it by pull request.

## Q2. [Delivery] Build a thin end-to-end slice first?

A walking skeleton is a minimal version that runs the whole way through, built first to prove the pieces connect before the real features go in. The current team practice does not use this ceremony. The forecaster work already follows dependency order, starting with access and personas.

A. No. Skip that ceremony and build features in the normal dependency order.
B. Yes. Build a thin end-to-end slice first before deeper product work.
C. Not yet defined.
D. Not applicable.
E. Decide later.
X. Other (please specify)

[Answer]: A. No. Skip that ceremony and build features in the normal dependency order.

## Q3. [Quality] How do we write tests relative to code?

The repository uses Vitest tests written after implementation, with mocks for the database, AI providers, and email. The current team practice is test-after and keeps the existing suite green. The framework default for this feature scope adds an 80% line-coverage floor.

A. Test-after: implement each layer, then write and run its tests. Keep the existing suite green, with no numeric coverage floor.
B. Test-after, and require an 80% line-coverage floor.
C. Test-driven: write a failing test first, then implement.
D. Behavior-driven: write scenarios first, then implement.
E. Acceptance-test-driven: write acceptance tests first, then implement.
X. Other (please specify)

[Answer]: A. Test-after: implement each layer, then write and run its tests. Keep the existing suite green, with no numeric coverage floor.

## Q4. [Delivery] How do we deploy once this leaves the laptop?

Today the application uses local Docker PostgreSQL and manual `npm run dev` and `npm run build`. There is no CI/CD pipeline. The approved forecaster delivery is manual and local.

A. Keep manual and local delivery for now. Apply schema changes with Prisma migrations locally. Add CI/CD later without affirming a deploy cadence yet.
B. When CI exists, deploy on merge to staging, and require a separate manual approval for production.
C. Aim for continuous deployment to production once tests are strong enough.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Keep manual and local delivery for now. Apply schema changes with Prisma migrations locally. Add CI/CD later without affirming a deploy cadence yet.

## Q5. [Development] Which code style should we keep?

The repository uses TypeScript with `strict: true`, Next.js ESLint, App Router under `src/`, domain services in `src/lib/*/`, and Zod at API JSON boundaries. Prettier is the affirmed formatter but is not configured yet.

A. Keep the current patterns: Prettier for TypeScript and JavaScript once it is configured, Next.js ESLint, `strict: true`, App Router under `src/`, domain services in `src/lib/*/`, and Zod at API JSON boundaries.
B. Keep the current patterns without adopting Prettier.
C. Defer style rules except TypeScript `strict: true` and the existing Next.js lint.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Keep the current patterns: Prettier for TypeScript and JavaScript once it is configured, Next.js ESLint, `strict: true`, App Router under `src/`, domain services in `src/lib/*/`, and Zod at API JSON boundaries.

## Q6. [Delivery] Which forecaster constraints should become standing project rules?

The approved forecaster decisions say the forecaster is built inside the existing application, existing productivity features keep working, delivery is manual and local, the audit log cannot be edited, free text must not contain personal data, existing roles stay, and there is no separate forecaster login.

A. Record those approved forecaster constraints as standing project rules, alongside the existing Prettier and lint rules.
B. Keep only the existing Prettier and lint rules.
C. Record no standing project rules.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Record those approved forecaster constraints as standing project rules, alongside the existing Prettier and lint rules.

## Consolidated Summary Confirmation

- Q1, where finished work lands: A. Keep `main` as the integration branch, and land finished work on it by pull request.
- Q2, thin end-to-end slice first: A. No. Skip that ceremony and build features in the normal dependency order.
- Q3, tests relative to code: A. Test-after: implement each layer, then write and run its tests. Keep the existing suite green, with no numeric coverage floor.
- Q4, deployment: A. Keep manual and local delivery for now. Apply schema changes with Prisma migrations locally. Add CI/CD later without affirming a deploy cadence yet.
- Q5, code style: A. Keep the current patterns: Prettier for TypeScript and JavaScript once it is configured, Next.js ESLint, `strict: true`, App Router under `src/`, domain services in `src/lib/*/`, and Zod at API JSON boundaries.
- Q6, standing project rules: A. Record the approved forecaster constraints as standing project rules, alongside the existing Prettier and lint rules.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
