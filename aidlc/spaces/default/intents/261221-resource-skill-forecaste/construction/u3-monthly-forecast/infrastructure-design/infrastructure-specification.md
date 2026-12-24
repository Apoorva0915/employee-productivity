# Infrastructure Specification — u3-monthly-forecast

**Upstream:** `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `logical-components.md`, `components.md`, `functional-spec.md`, `contract-summary.md`.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Compute model | Existing local Next.js application | Forecast routes stay in the same process as the Employee Productivity Assistant. [Q1] [NFR1.1, NFR1.2, NFR7.1] |
| Networking topology | Local development server on localhost | No new ingress, VPC, or load balancer. Forecast writes stay same-origin. |
| Storage strategy | Existing local PostgreSQL 16 | A Prisma migration adds forecast versions and rows. Forecast months are not cached. [performance-design.md] [NFR1.1, NFR9.1] |
| Environments | Local only | Delivery remains manual and local. |
| IaC approach | Existing Docker Compose for PostgreSQL and Prisma migrations for schema | No new cloud infrastructure. |
| Resource sizing | Existing local machine | About 50 projects, three window months, and about 10 rows per project-month. [NFR1.4] |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| PostgreSQL | database | Docker Compose `pgvector/pgvector:pg16`. The existing all-interface binding `5440:5432` is kept. Database name `productivity_assistant`. | Stores ForecastVersion and ForecastRow. The forecast migration creates an index on project and month so a month read and the batched month-status read do not scan every project. A unique constraint on project, month, and version number stops two rows from sharing one version. `npm run db:migrate` applies that migration. `npm run db:push` is not used for the forecast schema. [NFR1.3] |
| Next.js | compute | `npm run dev`, or `npm run build` and `npm start` | Serves the forecast month routes under `/api/forecaster/projects/{projectId}/forecast/{month}` and the forecast month screen. |
| Contribution registry | shared in-process slot | Projects and baseline owns `registerProjectMonthStatusProvider` (contract C11). Access owns `registerSeedContributor` (contract C10). Monthly forecasting registers the month-status provider and its seed contributor when the application starts. Registration is mandatory. | A missing month-status provider is not reported as Not started. Projects and Project baseline treat an absent contribution as an error. |
| Audit entries | shared store | Existing `audit_entries` table in the same PostgreSQL database. | Forecast authorizes a change, then writes the forecast change and calls the audit append in the same transaction. A failed write leaves the previous draft and writes no audit entry. [NFR5.1, NFR5.7] |
| Environment variables | secrets | Existing SESSION_SECRET and DATABASE_URL. FORECASTER_DEMO_PASSWORD stays local only. | No new secret is introduced for forecast. This unit does not write the AI log. [NFR8.1] |

## Request path

Every forecast route under `/api/forecaster/projects/{projectId}/forecast/{month}` asks the registered project activity provider first. An inactive or unknown project returns 404 and no forecast data for every persona, including System Admin, before `authorizeProject`. This 404 does not depend on `authorizeProject` returning 404. [NFR2.2]

A read then calls `authorizeProject(userId, projectId, "view")`. A write calls `authorizeProject(userId, projectId, "edit")`. The owning Project Manager and a System Admin may edit. Management may view and may not edit. A Management write returns 403 and changes nothing. Another Project Manager's active project returns 403 and no forecast data. A signed-in user with no forecaster persona receives 403 and no forecast data. An unauthenticated request returns 401 and no forecast data. [NFR2.1, NFR2.3, NFR2.7]

A month read loads one project-month, its rows, the project baseline, and earlier submitted months needed for role totals. A write that can change headcount reads the baseline, earlier submitted months, later submitted months, and the current draft inside the same database transaction as the write. Concurrent editors of the same draft are ordered by the revision token. A stale save returns 409 and keeps the saved draft. Submitting the same draft twice returns the already submitted month and creates no second submitted version. The submit path locks the draft row for that project and month inside the transaction so a second submit of the same draft cannot create another Final version. [NFR1.2, NFR2.6, NFR5.3]

A write for a month outside the forecast window is rejected and stores nothing. Request bodies are validated with Zod. An invalid row, a note longer than 280 characters, skills longer than 500 characters, or an email address or a run of 10 digits in the note or skills is refused, and the save stores nothing. [NFR2.4, NFR2.5]

A forecast read that cannot reach the database returns 503 and no forecast data. A write returns 503, leaves the previously saved draft unchanged, and writes no audit entry. [NFR5.2]

`listMonthStatuses` loads the requested project identifiers and months in one batched read. A database failure in that read rejects the call. The in-process consumer does not receive Not started. Projects and Project baseline return 503 and no project data when that read fails. The failure is logged. [NFR1.3, NFR5.2, NFR5.5]

Forecast routes inherit the existing application session cookie `epa_session` and its existing httpOnly, sameSite, and secure flags. This unit adds no separate cookie, no separate TLS terminator, and no separate database encryption control. [NFR2.1]

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Next.js application | existing application | u1-access-personas through u5-matcher-advisor | Same-origin routes and the existing session |
| PostgreSQL | existing application | u1-access-personas through u5-matcher-advisor | Prisma. Monthly forecasting owns ForecastVersion and ForecastRow. Access owns audit entries. Projects and baseline owns Project and the baseline tables. |
| Contribution registry | u1-access-personas owns C10 seed registration. u2-projects-baseline owns C11 month-status registration. | u2-projects-baseline consumes month status. u3-monthly-forecast registers the month-status provider and the demo submission seed. u4-tracker-report and u5-matcher-advisor read submitted forecasts in process. | In-process registry. Contract C11 names `registerProjectMonthStatusProvider` and assigns that slot to u2-projects-baseline. Contract C10 names `registerSeedContributor` and assigns that slot to u1-access-personas. |
| Access module | u1-access-personas | u3-monthly-forecast | `authorizeProject` and the forecast window. Forecast routes call the activity provider, then the access module, before returning forecast data. |
| Latest submitted forecasts | u3-monthly-forecast | u4-tracker-report, u5-matcher-advisor | In-process `listLatestSubmitted` and `listMonthStatuses`. Later units do not read forecast tables directly. |

## Seed

The demo seed runs only when `FORECASTER_DEMO_PASSWORD` is set. Access seeds the demo users first. Projects and baseline then creates Project Phoenix and asks access to create Phoenix ownership. Monthly forecasting then submits the first forecast-window month for Project Phoenix. Reseeding leaves an existing submission unchanged and does not move it onto the new first month. The seed logs whether that submission was created or left unchanged. It does not log a password. [NFR5.4, NFR5.6]

On 2026-12-23 the forecast window is January, February, and March 2027, so the first window month is January 2027. The seed uses the window the application computes, not a hard-coded month.
