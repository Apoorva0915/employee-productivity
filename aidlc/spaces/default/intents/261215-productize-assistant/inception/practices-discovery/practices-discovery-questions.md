# Practices Discovery Questions

Evidence from Reverse Engineering and the repo suggests answers where noted. Affirm or change them — these become the team's standing practices.

## Q1 — Where does finished work land?

Git is on branch `master` today; the framework default often says `main`. How should finished work land?

A. Keep **master** as the integration branch; merge via **pull request**
B. Rename/standardize on **main**; merge via **pull request**
C. Keep **master**; allow **direct push** for this team
D. Use **main** with **direct push**
X. Other (please specify)

[Answer]: B

## Q2 — Build a thin end-to-end slice first?

A walking skeleton is a minimal version that runs the whole way through, built first to prove the pieces connect before the real features go in. For productizing this POC (auth → tasks → summary/health against real Postgres), should we do that?

A. **No** — skip that ceremony; build features in the normal order (fits classic scope default)
B. **Yes** — first Unit must be a thin working slice (auth + tasks + health against real Postgres) before deeper product work
X. Other (please specify)

[Answer]: A

## Q3 — How do we write tests relative to code?

Repo today: Vitest after implementation (~29 tests), mocks for DB/AI/email; no TDD/BDD artifacts.

A. **test-after** — implement each layer, then write and run its tests (suggested from evidence)
B. **tdd** — failing test first, then implement
C. **bdd** — scenarios/specs first, then implement
D. **atdd** — acceptance tests first for the feature, then implement
E. **custom** — mix (describe under Other)
X. Other (please specify)

[Answer]: A

## Q4 — How do we deploy once this leaves the laptop?

Today: local Docker Postgres + manual `npm run dev`/`build`; no CI/CD in the repo.

A. Keep **manual/local** for now; add CI/CD later without affirming a deploy cadence yet
B. When CI exists: **deploy on merge to staging**; **production needs a separate manual approval** (org-style default)
C. Aim for **continuous deployment to production** once tests are strong enough
X. Other (please specify)

[Answer]: A

## Q5 — Code style beyond the linter?

Observed: TypeScript `strict`, Next.js ESLint (`next lint`), no Prettier checked in, `src/lib` services + Zod at API boundaries.

A. Keep current patterns; **no Prettier** until we add it deliberately; lint must pass before merge once CI exists
B. Adopt **Prettier** + keep Next ESLint; same structure conventions
C. Defer all style rules; only TypeScript strict + existing Next lint
X. Other (please specify)

[Answer]: B
