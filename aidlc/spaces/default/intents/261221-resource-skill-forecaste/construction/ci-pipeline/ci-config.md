# CI Configuration

**Upstream:** `code-summary` for `u1-access-personas`, `u2-projects-baseline`, `u3-monthly-forecast`, `u4-tracker-report`, and `u5-matcher-advisor`; `build-and-test-summary`; `build-test-results` in `construction/build-and-test/test-results.md`; per-unit `cicd-pipeline.md` under infrastructure design.

## Current state

No CI pipeline existed in this repository. Delivery remains manual and local: Docker Compose PostgreSQL, Prisma migrations, `npm test`, `npm run build`, and the local Next.js server. This stage adds a GitHub Actions workflow so the checks Build and Test recorded can run on pull requests and on `main`.

## Tool and triggers

| Choice | Value |
|---|---|
| CI tool | GitHub Actions [Q1] |
| Workflow file | `.github/workflows/ci.yml` |
| Triggers | Pull requests into `main`, and pushes to `main` [Q2] |
| Runner | `ubuntu-latest` |
| Node.js | 22, matching the local build instructions |

Finished work still reaches `main` by pull request. The workflow does not deploy.

## Workflow steps

1. Check out the commit.
2. Install Node.js 22 and restore the npm cache.
3. `npm ci`
4. Start a `pgvector/pgvector:pg16` service with database `productivity_assistant`.
5. `npm run db:migrate`
6. `npx tsc --noEmit`
7. `npm test`
8. `npm run build`

The CI database listens on port 5432 inside the runner. Local Compose keeps host port 5440. `DATABASE_URL` in the workflow points at the CI service. `SESSION_SECRET` in the workflow is a CI-only placeholder of at least 32 characters. It is not a production secret.

## What the workflow does not do

- It does not run `npm run db:seed-forecaster`. The demo seed needs `FORECASTER_DEMO_PASSWORD`, which stays unset.
- It does not set `GEMINI_API_KEY`. Advisor tests keep Gemini behind a mock.
- It does not run `next lint`. No ESLint configuration file is present, and `next lint` stops to ask how to configure ESLint. [Q3]
- It does not publish an artifact. [Q4]
- It does not deploy to staging or production. Those environments are not in this repository.

## Local equivalent

The same commands remain the local gate:

```bash
npm run db:migrate
npx tsc --noEmit
npm test
npm run build
```

Local PostgreSQL stays on Docker Compose port 5440. `.env` stays untracked.

## Secrets

`SESSION_SECRET`, `DATABASE_URL`, `GEMINI_API_KEY`, and `FORECASTER_DEMO_PASSWORD` stay out of git. The workflow uses only the CI placeholder values named above. It does not read the local `.env` file.

## Assumptions & Open Questions

None.
