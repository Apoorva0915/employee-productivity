# Tech Stack Decisions — u4-tracker-report

**Upstream:** `requirements.md`, `technology-stack.md`.

| ID | Decision |
|---|---|
| NFR7.1 | Keep the existing Next.js application, TypeScript, Prisma, and PostgreSQL. Existing productivity tests remain green. A separate reporting store was set aside because the tracker and the report must reuse the existing users, session, and database. |
| NFR9.1 | Deliver locally with Docker Compose for PostgreSQL. This unit adds no schema change of its own. Local recovery is a manual return to an earlier commit and a locally restored database named productivity_assistant. |

## Assumptions & Open Questions

None.
