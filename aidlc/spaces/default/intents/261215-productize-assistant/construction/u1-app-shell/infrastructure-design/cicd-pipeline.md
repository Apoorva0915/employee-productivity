# CI/CD Pipeline — u1-app-shell

**Upstream:** NFR5 / NFR5.1, team Testing Posture (test-after, Vitest), project Mandated Prettier + `next lint`, verification command `npm test`.  
**Stance:** Full CI/CD and staging-on-merge are **not required** this release. Document the **local / future-CI** path for shell changes.

## Delivery path (this release)

1. Developer implements shell under App Router / components path.
2. Run Prettier (once configured) on touched TS/JS/CSS.
3. Run `next lint` / `npm run lint`.
4. Run shell component tests via Vitest (part of `npm test`).
5. Manual smoke: AuthShell + AppShell layouts, skip link, nav, light theme (no FOUC).
6. Merge to `main` via **pull request** (team Way of Working).

## Stage → gate mapping (when CI is introduced later)

| Stage | Gate | Shell-specific |
|-------|------|----------------|
| Install | deps resolve | — |
| Lint | `next lint` green | Shell files included |
| Format | Prettier check | Shell files included |
| Unit test | `npm test` | Shell `*.component.test.tsx` |
| Build | `npm run build` | CSS tokens in production bundle |
| Deploy | Manual/local `npm start` | No separate shell deploy |

## Deployment strategy

- **Strategy:** In-process with app; no blue-green/canary for shell alone.
- **Rollback:** Revert PR / redeploy previous app revision.
- **Secrets in CI:** None for shell; SESSION_SECRET etc. remain server env (U2/U7).

## Explicit deferrals

- Hosted CI runners, staging environment, WAF/HTTPS edge — out of requirements scope for this release.
