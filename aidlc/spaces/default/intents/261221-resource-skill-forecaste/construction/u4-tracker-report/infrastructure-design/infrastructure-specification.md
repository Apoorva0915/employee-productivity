# Infrastructure Specification — u4-tracker-report

**Upstream:** `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `logical-components.md`, `components.md`, `functional-spec.md`, `contract-summary.md`.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Compute model | Existing local Next.js application | Tracker, report, and CSV routes stay in the same process as the Employee Productivity Assistant. [Q1] [NFR1.1, NFR1.2, NFR7.1] |
| Networking topology | Local development server on localhost | No new ingress, VPC, or load balancer. These reads stay same-origin. |
| Storage strategy | Existing local PostgreSQL 16 | This unit adds no schema change. Tracker, report, and CSV results are not cached. Each request reads PostgreSQL. [performance-design.md] [NFR1.1, NFR9.1] |
| Environments | Local only | Delivery remains manual and local. |
| IaC approach | Existing Docker Compose for PostgreSQL and Prisma migrations for schema already owned by earlier units | No new cloud infrastructure. |
| Resource sizing | Existing local machine | About 50 projects, three window months, and about 10 rows per project-month. [NFR1.4] |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| PostgreSQL | database | Docker Compose `pgvector/pgvector:pg16`. The existing all-interface binding `5440:5432` is kept. Database name `productivity_assistant`. | This unit does not open forecast or project tables itself. Project and baseline reads go through the projects module. Month status and latest submitted forecasts go through C8 `listMonthStatuses` and `listLatestSubmitted`. This unit adds no table, index, or migration. `npm run db:migrate` applies migrations already owned by earlier units. `npm run db:push` is not used. [NFR9.1] |
| Next.js | compute | `npm run dev`, or `npm run build` and `npm start` | Serves `GET /api/forecaster/tracker`, `GET /api/forecaster/report`, and `GET /api/forecaster/report.csv`, plus the Submission tracker and Org report screens. |
| Contribution registry | shared in-process slot | Startup order is fixed. The existing bootstrap module `src/lib/forecaster/register-contributions.ts` first asks this unit to call `registerNavigationCountProvider` (contract C10, owned by access). After that, and only when the skill matcher unit is present, the same bootstrap asks that later unit to call this unit's `registerMatcher` with contract C9 `matchSubmittedForecasts`. Until that second call runs, the matcher slot stays empty. | A missing matcher registration still loads the report, with every filtered addition Unclassified. A registered matcher failure returns 503. A failed navigation count stays unset. |
| Access module | shared authorization | Existing session and `authorizePage`. | Tracker calls `authorizePage(userId, "tracker")`. Report and CSV call `authorizePage(userId, "report")`. These reads do not call `authorizeProject`. |
| Environment variables | secrets | Existing SESSION_SECRET and DATABASE_URL. | No new secret is introduced. This unit does not write the AI log. [NFR8.1] |

## Request path

Each tracker, report, and CSV request starts one timer at route entry. The two-second budget is that end-to-end time: session check, `authorizePage`, any navigation-count work access performs while building the access context, data reads, matching when the matcher is registered, filtering, and the response. [performance-design.md] [NFR1.1, NFR1.2, NFR1.5]

An unauthenticated request returns 401 and no tracker, report, or CSV data. Only Management and System Admin can open these routes. A Project Manager and a signed-in user with no forecaster persona receive 403 and no data. A refused or unavailable response uses `application/problem+json`. [NFR2.1, NFR2.2, NFR2.3]

If `authorizePage` cannot complete because the access store is unavailable, the route returns 503 with `application/problem+json` and no data. A failed navigation count during that check leaves the count unset and does not turn the data read into a 503. [NFR5.2, NFR5.7]

The tracker loads active projects once, then asks `listMonthStatuses` for those project identifiers and the three window months in one batched read. Inactive projects are omitted. The org report loads `listLatestSubmitted` for the three window months and keeps only active projects. Drafts are excluded. When the matcher slot is filled, the report calls the registered matcher on that full submitted set before filters. Contract C9 and `registerMatcher` stay `(submitted) => Promise<MatcherResult>` and do not add a deadline parameter. The route computes `remainingMs` as 2000 minus the milliseconds already elapsed since route entry, then waits with `Promise.race` between the matcher promise and a timer of `remainingMs`. If the timer wins, or `remainingMs` is already zero, the route returns 503 and no report or CSV data. A matcher result that arrives after that 503 is discarded and is not written anywhere. [NFR1.3, NFR5.3]

A report or CSV filter that is not a valid month, role, or view returns 400 and no report data. Query values are validated before any report payload is built. Monthly view with no month uses the first window month. [NFR2.6]

CSV text cells that begin with =, +, -, or @ are escaped. Numeric addition and deletion cells stay numeric. A value containing a comma, quote, or newline is quoted and reads back unchanged. Skills and notes on the screens are rendered as non-executable text. [NFR2.5, NFR2.7]

When the database fails, a tracker, report, or CSV read returns 503 and no data. A failed load is not shown as an empty result. An empty report stays distinct from a failed load, and CSV remains available when the report says there is no submitted data for that selection. [NFR5.2, NFR5.4]

Contract C4 currently lists 200, 400, 401, and 403 on these paths. The functional specification and this design also require 503 Unavailable for a database failure, an access-store failure, a registered matcher failure, and a request that reaches the shared deadline. Clients treat that 503 as `application/problem+json` with no tracker, report, or CSV data. Until a later contract update adds `Unavailable` to those three C4 paths, the route tests in `cicd-pipeline.md` are the delivery check that each of those routes returns that 503 shape.

These routes inherit the existing session cookie `epa_session` and its existing httpOnly, sameSite, and secure flags. This unit adds no separate cookie, no separate TLS terminator, and no separate database encryption control. [NFR2.1]

Tracker and report reads leave saved forecast data unchanged. This unit stores no forecast rows and writes no audit entry. [NFR5.1]

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Next.js application | existing application | u1-access-personas through u5-matcher-advisor | Same-origin routes and the existing session |
| PostgreSQL | existing application | u1-access-personas through u5-matcher-advisor | Prisma is used by the owning units. This unit reads through the projects module and through C8. It owns no table and does not query forecast tables directly. |
| Navigation count slot | u1-access-personas owns C10 `registerNavigationCountProvider` | u4-tracker-report registers the tracker count. Access reads that count when it builds context for Management and System Admin. | In-process registry. A failed count stays unset. |
| Matcher slot | u4-tracker-report owns `registerMatcher` | u5-matcher-advisor registers C9 `matchSubmittedForecasts` when that unit is present. | In-process slot. An empty slot still loads the report. |
| Latest submitted forecasts and month status | u3-monthly-forecast | u4-tracker-report | In-process `listLatestSubmitted` and `listMonthStatuses`. This unit does not read forecast tables directly. |
| Active projects | u2-projects-baseline | u4-tracker-report | In-process project reads. Inactive projects are omitted from the tracker and the report. |
| Access module | u1-access-personas | u4-tracker-report | `authorizePage` for tracker and report. |

## Assumptions & Open Questions

None.
