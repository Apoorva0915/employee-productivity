# Scalability Design — u5-matcher-advisor

**Upstream:** `scalability-requirements.md`, `tech-stack-decisions.md`, `functional-spec.md`.

## Capacity

The matcher and the advisor stay inside the existing Next.js application and PostgreSQL database. The matcher supports about 50 projects, three window months, and about 10 rows per project-month without a separate matching service. The two-second target holds at that volume. [NFR1.3]

Reads are batched. The matcher loads active project ids once, then loads the latest submitted forecasts for the three window months, then matches in process. It does not store a matcher copy.

## Stack

The unit keeps the existing local stack. Schema changes for advisor runs, decisions, and the AI log are applied with Prisma migrations. Local recovery is a manual return to an earlier commit and a locally restored database named `productivity_assistant`. [NFR9.1]

## Assumptions & Open Questions

None.
