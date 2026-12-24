# Tech Stack Decisions — u2-projects-baseline

**Upstream:** `requirements.md`, `technology-stack.md`.

| ID | Decision |
|---|---|
| NFR7.1 | Keep the existing Next.js application, TypeScript, Prisma, and PostgreSQL. Existing productivity tests remain green. A separate projects store was set aside because projects must reuse the existing users, session, and database. [Q3] |
| NFR9.1 | Deliver locally with Docker Compose for PostgreSQL. Schema changes use Prisma migrations. |

## Assumptions & Open Questions

None.
