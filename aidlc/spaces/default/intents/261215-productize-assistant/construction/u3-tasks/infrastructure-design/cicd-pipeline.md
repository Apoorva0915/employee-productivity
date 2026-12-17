# CI/CD Pipeline — u3-tasks

**Upstream:** NFR5 / NFR5.5, team Testing Posture, project Mandated Prettier + `next lint`, `performance-design.md`, `security-design.md`.  
**Stance:** Full CI/CD and staging-on-merge are **not required** this release. Document local / future-CI path for TaskManagement.

## Delivery path (this release)

1. Ensure Task routes call U2 `authorize` before Prisma; bind create to session userId.
2. Confirm OverdueProjector uses start-of-today UTC; expose `overdue` on list responses (C2).
3. Export C8 helpers (`listTasksForUser`, `listPendingOverdue`) from TaskRepository for U4/U6.
4. Wire TasksUI: AppShell, inline edit, reportees picker, banner host (U4).
5. Add/adjust Vitest for CRUD, empty list, authorize deny, manager mutate deny, overdue, C8.
6. Run Prettier (once configured) on touched TS.
7. Run `next lint` / `npm run lint`.
8. Run `npm test` (task suite + existing suite green).
9. Manual smoke: create/list/edit/complete/delete; manager view-only; peer 403.
10. Merge to `main` via **pull request**.

## Stage → gate mapping (when CI is introduced later)

| Stage | Gate | Task-specific |
|-------|------|---------------|
| Install | deps resolve | no new infra deps expected |
| Lint | `next lint` green | `/api/tasks` + `src/lib/tasks` |
| Format | Prettier check | same |
| Unit test | `npm test` | authorize, overdue, C8, empty list |
| Build | `npm run build` | Route Handlers + `/tasks` page |
| Deploy | Manual/local `npm start` + Compose | Session + DATABASE_URL required |
| Smoke | self CRUD + manager read + `/api/health` | Tasks work; health still public |

## Deployment strategy

- **Strategy:** In-process with app; no separate task container.
- **Rollback:** Revert PR / previous app revision; Task migrations additive-only.
- **Secrets in CI:** Reuse app `DATABASE_URL` / `SESSION_SECRET`; never commit.

## Explicit deferrals

- Task queue / worker fleet, Redis list cache, hosted CI, staging, WAF — out of this release (NFR5 / Q6).
- Digest job scheduling — **u5-digest-worker**.
