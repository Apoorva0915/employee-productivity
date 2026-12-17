# CI/CD Pipeline — u5-digest-worker

**Upstream:** NFR5 / NFR5.5, team Testing Posture, `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `logical-components.md`, `components.md`, `tech-stack-decisions.md`.  
**Stance:** Full CI/CD not required this release. Document local / future-CI path for the digest job edge.

## Delivery path (this release)

1. Add `POST /api/jobs/digest` with `X-Job-Token` vs env `DIGEST_JOB_TOKEN` (fail closed if unset; prefer timing-safe compare).
2. Wire JobTokenGate → C9 `runDailyDigest`; map 202 `{ sent, skipped }` / 401 / 5xx problem+json.
3. Document `DIGEST_JOB_TOKEN` in `.env.example` (user-owned file — only if productization requires it).
4. Document host cron example for 09:00 UTC calling C6 with the token.
5. Vitest: missing token 401, wrong token 401, session-only 401, unset env fail-closed, C9 mock success/fail.
6. Unit-scoped vitest + `npm test` green.
7. Manual smoke: curl job with token → 202; without → 401.
8. Merge to `main` via **pull request**.

## Stage → gate mapping (when CI is introduced later)

| Stage | Gate | Job-specific |
|-------|------|--------------|
| Install | deps resolve | no new infra deps |
| Lint | `next lint` green | `/api/jobs` + `src/lib/jobs` |
| Unit test | `npm test` | token gate + C9 mock |
| Build | `npm run build` | Job route included |
| Deploy | Manual/local | Set `DIGEST_JOB_TOKEN`; configure cron |
| Smoke | POST job + deny paths | No session blast |

## Explicit deferrals

- EventBridge / Lambda / CDK for schedule — out of this release (NFR5).
- Multi-AZ job HA — deferred (NFR5.4).
