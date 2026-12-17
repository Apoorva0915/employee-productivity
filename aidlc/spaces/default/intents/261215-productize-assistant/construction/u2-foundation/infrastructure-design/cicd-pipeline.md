# CI/CD Pipeline — u2-foundation

**Upstream:** NFR5 / NFR5.5, team Testing Posture, project Mandated Prettier + `next lint`.  
**Stance:** Full CI/CD and staging-on-merge are **not required** this release. Document local / future-CI path for foundation auth/org.

## Delivery path (this release)

1. Implement SessionGate (fail-closed), AuthRoutes, LockoutPolicy, AuthorizePort, OrgRoutes, AuthAdminUI per U2 design.
2. Add Prisma fields/models for User lockout window + ManagerReportee; migrate against Compose Postgres.
3. Configure `.env` with required `SESSION_SECRET` and optional OIDC vars (never commit secrets).
4. Ensure session middleware **excludes** `/api/health` (U7).
5. Run Prettier (once configured) on touched TS.
6. Run `next lint` / `npm run lint`.
7. Run `npm test` (register/login/lockout/authorize/org + existing suite green).
8. Manual smoke: register/login; lockout; SSO if IdP configured; admin assign; peer 403.
9. Merge to `main` via **pull request**.

## Stage → gate mapping (when CI is introduced later)

| Stage | Gate | Foundation-specific |
|-------|------|---------------------|
| Install | deps resolve | password-hash + OIDC client deps |
| Lint | `next lint` green | auth/org + authorize modules |
| Format | Prettier check | same |
| Unit test | `npm test` | lockout, authorize, fail-closed secret |
| Build | `npm run build` | Route Handlers + pages included |
| Deploy | Manual/local `npm start` + Compose | Env must set SESSION_SECRET |
| Smoke | login + `/api/health` | Auth works; health still public |

## Deployment strategy

- **Strategy:** In-process with app; no separate auth container.
- **Rollback:** Revert PR / previous app revision; DB migrations additive-only.
- **Secrets in CI:** Inject `SESSION_SECRET` / OIDC secrets as CI secrets when integration tests need them; never commit.

## Explicit deferrals

- Cognito User Pool / Hosted UI IaC, Secrets Manager, Redis sessions, hosted CI, staging, WAF — out of this release (NFR5 / Q6).
