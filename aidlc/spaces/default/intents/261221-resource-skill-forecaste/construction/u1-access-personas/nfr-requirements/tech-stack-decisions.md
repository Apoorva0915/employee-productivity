# Tech Stack Decisions — u1-access-personas

| ID | Decision |
|---|---|
| NFR7.1 | Keep the existing Next.js application, TypeScript, Prisma, and PostgreSQL. Existing productivity tests remain green. This keeps the existing session and the existing productivity features in one application. A separate access service was set aside because it would add another sign-in and another database. [Q3] |
| NFR9.1 | Deliver locally with Docker Compose for PostgreSQL. Schema changes use Prisma migrations. |

## Assumptions & Open Questions

None.
