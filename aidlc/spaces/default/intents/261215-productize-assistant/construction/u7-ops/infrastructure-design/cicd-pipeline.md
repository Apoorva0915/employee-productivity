# CI/CD Pipeline — u7-ops

**Upstream:** NFR5 / NFR5.5, team Testing Posture, project Mandated Prettier + `next lint`, bolt-plan B5 (health demo).  
**Stance:** Full CI/CD and staging-on-merge are **not required** this release. Document local / future-CI path for ops changes.

## Delivery path (this release)

1. Implement/adjust `GET /api/health` and StructuredLogger per U7 design.
2. Ensure `/api/health` remains reachable without session (coordinate with U2 middleware).
3. Run Prettier (once configured) on touched TS.
4. Run `next lint` / `npm run lint`.
5. Run `npm test` (health ok/degraded cases + logger JSON shape).
6. Manual demo: Compose Postgres up → health `ok`; Postgres down → `degraded` with HTTP 200.
7. Merge to `main` via **pull request** (team Way of Working).

## Stage → gate mapping (when CI is introduced later)

| Stage | Gate | Ops-specific |
|-------|------|--------------|
| Install | deps resolve | — |
| Lint | `next lint` green | health + logger files |
| Format | Prettier check | same |
| Unit test | `npm test` | health + logger tests |
| Build | `npm run build` | Route Handler included |
| Deploy | Manual/local `npm start` + Compose | No separate ops deploy |
| Smoke | curl/GET `/api/health` | Assert JSON shape |

## Deployment strategy

- **Strategy:** In-process with app; no separate ops container.
- **Rollback:** Revert PR / previous app revision.
- **Secrets in CI:** `DATABASE_URL` for integration if added later; never commit secrets. SESSION_SECRET remains U2.

## Explicit deferrals

- Hosted CI runners, staging, ALB health checks in AWS, log aggregation pipelines — out of this release (NFR5).
