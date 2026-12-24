# Scalability Design — u3-monthly-forecast

**Upstream:** `scalability-requirements.md`, `tech-stack-decisions.md`, `requirements.md`.

## Capacity

Monthly forecasting stays inside the existing Next.js application and PostgreSQL database. It supports about 50 projects, three window months, and about 10 rows per project-month without a separate forecast service. The one-second forecast targets hold at that volume. [NFR1.4]

## Stack

The unit keeps the existing local stack. Schema changes for forecast versions and rows use Prisma migrations. Local recovery is a manual return to an earlier commit and a locally restored database named `productivity_assistant`. [NFR9.1]

## Assumptions & Open Questions

None.
