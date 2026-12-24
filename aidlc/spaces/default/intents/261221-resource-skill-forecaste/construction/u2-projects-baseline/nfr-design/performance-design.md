# Performance Design — u2-projects-baseline

**Upstream:** `performance-requirements.md`, `security-requirements.md`, `scalability-requirements.md`, `reliability-requirements.md`, `observability-requirements.md`, `tech-stack-decisions.md`, `functional-spec.md`, `contract-summary.md`.

## Strategy

Project reads run in-process in the existing Next.js application. One Projects request loads the visible active projects, their baseline role totals, and their technologies, then asks the month-status contribution for the three forecast-window months. [NFR1.1]

The technology list reads seeded technologies and skill suggestions in one query path. [NFR1.2]

## Caching

Projects and baselines are not cached. Each request reads them from PostgreSQL so a later ownership or seed change is visible on the next request. [Q2]

## Budgets

| Operation | Budget |
|---|---|
| Projects | Under 1 second for 95 percent of requests, with about 50 projects |
| Project baseline | Under 1 second for 95 percent of requests |
| Technology list | Under 1 second for 95 percent of requests |

## Indexes

- Project is indexed by active.
- BaselineGroup is indexed by projectId.
- BaselineRoleCount is indexed by baselineGroupId.
- SkillSuggestion is indexed by technologyId.
