# Tech Stack Decisions — u5-matcher-advisor

**Upstream:** `requirements.md`, `technology-stack.md`.

| ID | Decision |
|---|---|
| NFR7.1 | Keep the existing Next.js application, TypeScript, Prisma, and PostgreSQL. Existing productivity tests remain green. The advisor uses the Gemini integration already configured in this project. A separate matching service and a separate advisor model were set aside because the matcher and the advisor must reuse the existing users, session, and database. |
| NFR9.1 | Deliver locally with Docker Compose for PostgreSQL. Schema changes for advisor runs, decisions, and the AI log are applied with Prisma migrations. Local recovery is a manual return to an earlier commit and a locally restored database named productivity_assistant. |

## Assumptions & Open Questions

None.
