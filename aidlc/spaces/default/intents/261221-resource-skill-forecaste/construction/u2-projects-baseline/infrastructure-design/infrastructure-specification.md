# Infrastructure Specification — u2-projects-baseline

**Upstream:** `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `logical-components.md`, `components.md`, `functional-spec.md`, `contract-summary.md`.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Compute model | Existing local Next.js application | Project reads stay in the same process as the Employee Productivity Assistant. [Q1] [NFR1.1, NFR1.3] |
| Networking topology | Local development server on localhost | No new ingress, VPC, or load balancer. |
| Storage strategy | Existing local PostgreSQL 16 | A Prisma migration adds the project and technology tables. Projects and baselines are not cached. [NFR9.1] |
| Environments | Local only | Delivery remains manual and local. |
| IaC approach | Existing Docker Compose for PostgreSQL and Prisma migrations for schema | No new cloud infrastructure. |
| Resource sizing | Existing local machine | About 50 projects and about 100 users. |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| PostgreSQL | database | Docker Compose `pgvector/pgvector:pg16`. The existing all-interface binding `5440:5432` is kept. | Stores Technology, SkillSuggestion, SkillAdjacency, Project, BaselineGroup, and BaselineRoleCount. The project migration creates indexes on Project active, BaselineGroup projectId, BaselineRoleCount baselineGroupId, and SkillSuggestion technologyId. `npm run db:migrate` applies that migration. `npm run db:push` is not used for the project schema. |
| Next.js | compute | `npm run dev`, or `npm run build` and `npm start` | Serves `GET /api/forecaster/projects`, `GET /api/forecaster/projects/{projectId}`, and `GET /api/forecaster/technologies`, plus Projects and Project baseline. |
| Contribution registry | shared in-process slot | Access owns `registerProjectActivityProvider`. Projects and baseline registers the activity provider, the owned-project names, and its seed contribution when the application starts. | Monthly forecasting later fills the month-status contribution. Until then each forecast-window month is Not started. |
| Environment variables | secrets | Existing SESSION_SECRET and DATABASE_URL. FORECASTER_DEMO_PASSWORD stays local only. | No new secret is introduced for project reads. |

## Request path

`GET /api/forecaster/projects` calls `authorizePage(userId, "projects")` and then reads only the active projects the caller may view. [NFR2.1, NFR2.2, NFR2.3]

`GET /api/forecaster/projects/{projectId}` calls `authorizePage(userId, "projects")`, then asks the registered activity provider. An inactive or unknown project returns 404 and no project data for every persona, including System Admin, before any baseline is read. The route then calls `authorizeProject(userId, projectId, "view")`. Another Project Manager's active project returns 403 and no project data. This 404 does not depend on `authorizeProject`. [NFR2.4]

`GET /api/forecaster/technologies` without a project identifier calls `authorizePage(userId, "projects")`. A caller with no forecaster persona receives 403. When a project identifier is present, the technologies route first asks the same activity provider and returns 404 with no technology payload for an inactive or unknown project, for every persona including System Admin. Only after that check does the route call `authorizeProject`. The catalog route does not rely on `authorizeProject` to produce 404. [NFR2.5]

A database failure on a project read returns 503 and no project data. An activity-provider failure is treated as unavailable and also returns 503. [NFR5.2]

No route creates a project or edits a baseline. This unit writes no audit entry. The seed asks access to create the first Phoenix ownership. [NFR2.6, NFR5.7]

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Next.js application | existing application | u1-access-personas through u5-matcher-advisor | Same-origin routes and the existing session |
| PostgreSQL | existing application | u1-access-personas through u5-matcher-advisor | Prisma. Projects and baseline owns Technology, SkillSuggestion, SkillAdjacency, Project, BaselineGroup, and BaselineRoleCount. Access owns ProjectOwnership. |
| Contribution registry | u1-access-personas | u2-projects-baseline, u3-monthly-forecast, u4-tracker-report, u5-matcher-advisor | In-process registry. Contract C10 names `registerProjectActivityProvider`. This unit registers project activity, owned-project names, and the project seed contribution. Monthly forecasting fills month status. |
| Access module | u1-access-personas | u2-projects-baseline | `authorizePage`, `authorizeProject`, and `createOwnership`. Project routes call the access module before returning project data. |

## Seed

The demo seed runs after access has seeded the demo users. The project seed contribution creates the twelve technologies, skill suggestions, and directed adjacency pairs, then Project Phoenix and its baseline, then asks access to create Phoenix ownership. The write is one transaction. If it fails, those new records roll back. An existing record is left unchanged. [NFR5.1]

Seeded technologies are .NET, Java, Python, Node.js, Angular, React, Manual Testing, Selenium, Power BI, SQL Server, Business Analysis, and Agile / Scrum. Phoenix baseline is Java 1 Tech Lead and 2 Developers; React 3 Developers; .NET 1 Tech Lead and 4 Developers; Manual Testing 1 QA; Python 3 Developers. Adjacency is .NET to React 30 Medium, .NET to Java 20 Low, Manual Testing to Selenium 20 Medium, Angular to React 15 Low, Java to Python 25 Medium, and SQL Server to Power BI 15 Low.
