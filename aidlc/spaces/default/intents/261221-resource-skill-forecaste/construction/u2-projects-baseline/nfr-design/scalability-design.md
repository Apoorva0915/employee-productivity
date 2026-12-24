# Scalability Design — u2-projects-baseline

**Upstream:** `scalability-requirements.md`, `tech-stack-decisions.md`.

## Strategy

Projects stay inside the one Next.js application and the one local PostgreSQL database. [NFR1.3, NFR9.1]

The Projects list is not paged. About 50 projects fit the one-second target.

## Capacity

The design holds for about 50 projects and about 100 users.
