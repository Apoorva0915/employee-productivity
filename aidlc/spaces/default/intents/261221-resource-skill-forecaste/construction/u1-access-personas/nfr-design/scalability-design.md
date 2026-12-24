# Scalability Design — u1-access-personas

**Upstream:** `scalability-requirements.md`, `tech-stack-decisions.md`.

## Strategy

Access stays inside the one Next.js application and the one local PostgreSQL database. [NFR1.3, NFR9.1]

`GET /api/forecaster/audit` accepts the existing `projectId`, `from`, and `to` filters and adds `page` and `pageSize`. The default `pageSize` is 50, and 50 is the maximum. `page` starts at 1. The one-second Audit & AI log target holds for about 10,000 audit entries and about 2,000 AI log entries. `GET /api/forecaster/ai-log` also accepts `page` and `pageSize`. Access pages the AI log after reading the provider result, at 50 entries per page. The audit and AI-log responses include `page`, `pageSize`, and `hasMore`.

## Capacity

The design holds for about 50 projects and about 100 users.
