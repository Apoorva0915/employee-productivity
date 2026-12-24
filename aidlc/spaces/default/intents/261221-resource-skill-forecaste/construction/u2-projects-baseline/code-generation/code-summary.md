# Code Summary — u2-projects-baseline

## Delivered

Projects list and project baseline read paths, the technology catalog HTTP API, in-process catalog functions (C7), contribution registration for activity, owned-project names, and the project seed, plus Prisma models and migration for technologies, projects, and baselines.

## Application layout

| Area | Path |
|---|---|
| Catalog service | `src/lib/forecaster/projects.ts` |
| Demo seed contribution | `src/lib/forecaster/project-seed.ts` |
| Contribution wiring | `src/lib/forecaster/register-contributions.ts` |
| Month-status slot | `src/lib/forecaster/registry.ts` (`registerProjectMonthStatusProvider`) |
| HTTP API | `src/app/api/forecaster/projects/`, `technologies/` |
| Screens | `src/components/forecaster/ProjectsScreen.tsx`, `ProjectBaselineScreen.tsx` |
| Pages | `src/app/projects/` |
| Schema | `prisma/schema.prisma`, migration `20261224000000_u2_projects_baseline` |

## Behaviour highlights

- **Access:** List and catalog-only technologies call `authorizePage(..., "projects")`. Named `projectId` routes call `resolveProjectActivity` first; inactive or unknown returns **404** before `authorizeProject`, including System Admin.
- **Visibility:** Project Managers see owned active projects only; Management and System Admin see all active projects.
- **Month status:** Reads optional C11 provider; when absent, forecast-window months are **Not started**. Baseline detail exposes `earlierMonths` for stored months outside the window that are not Not started.
- **Seed:** Twelve technologies, skill suggestions, six adjacency pairs, Project Phoenix baseline, then `createOwnership` for `pallav.jain@forecaster.example`. Idempotent on re-run; no audit writes from the catalog seed.

## Tests

Unit-scoped command (see `unit-test-instructions.md`): 29 tests across data model, catalog, seed, API routes, and screens. Full suite: **237** tests, all green.

## Out of scope (unchanged)

No create-project or baseline-edit routes, no forecast writes, no audit append from catalog reads or seed.