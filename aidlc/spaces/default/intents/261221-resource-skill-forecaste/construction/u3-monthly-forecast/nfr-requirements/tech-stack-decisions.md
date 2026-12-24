# Tech Stack Decisions — u3-monthly-forecast

**Upstream:** `requirements.md`, `technology-stack.md`.

| ID | Decision |
|---|---|
| NFR7.1 | Keep the existing Next.js application, TypeScript, Prisma, and PostgreSQL. Existing productivity tests remain green. A separate forecast store was set aside because forecasts must reuse the existing users, session, and database. [Q3] |
| NFR9.1 | Deliver locally with Docker Compose for PostgreSQL. Schema changes for forecast versions and rows use Prisma migrations. Local recovery is a manual return to an earlier commit and a locally restored database named productivity_assistant. |

## Assumptions & Open Questions

None.
