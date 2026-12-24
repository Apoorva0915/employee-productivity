# Scalability Design — u4-tracker-report

**Upstream:** `scalability-requirements.md`, `tech-stack-decisions.md`, `functional-spec.md`.

## Capacity

The tracker, the org report, and the CSV stay inside the existing Next.js application and PostgreSQL database. They support about 50 projects, three window months, and about 10 rows per project-month without a separate reporting service. The two-second targets hold at that volume. [NFR1.4]

Reads are batched. The tracker status read covers the requested active projects and window months together. The report loads the latest submitted set for the window once, then filters in process. Neither screen scans one project at a time, and neither stores a reporting copy.

## Stack

The unit keeps the existing local stack. This unit adds no schema change of its own. Schema already used by access, projects, and forecasts stays on Prisma migrations applied locally. Local recovery is a manual return to an earlier commit and a locally restored database named `productivity_assistant`. [NFR9.1]

## Assumptions & Open Questions

None.
