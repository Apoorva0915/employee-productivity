# Performance Design — u1-access-personas

**Upstream:** `performance-requirements.md`, `security-requirements.md`, `scalability-requirements.md`, `reliability-requirements.md`, `observability-requirements.md`, `tech-stack-decisions.md`, `functional-spec.md`, `contract-summary.md`.

## Strategy

Access decisions run in-process in the existing Next.js application. One access decision reads the user, the stored persona, and, when a project is named, that project's ownership in one Prisma query path. No cross-service call is made. [NFR1.1]

Users & roles reads users, personas, and ownership rows together. Audit & AI log reads one page of audit entries and the AI log. [NFR1.2]

## Caching

Access does not cache persona or role. Each request reads them from PostgreSQL so a persona change applies on the next request. The forecast window is computed from the current time in Asia/Kolkata and is not stored.

## Budgets

| Operation | Budget |
|---|---|
| Access decision | Under 500 milliseconds for 95 percent of requests |
| Users & roles | Under 1 second for 95 percent of requests |
| Audit & AI log | Under 1 second for 95 percent of requests |

## Indexes

- ForecasterPersona is keyed by userId.
- ProjectOwnership is keyed by projectId and indexed by ownerUserId.
- AuditEntry is indexed by `at` and by `projectId` with `at`.
