# Tech Stack Decisions — u6-summaries

**Upstream:** `technology-stack.md`, `requirements.md` (NFR3, NFR5), C4, C7, C8, functional-spec.

| ID | Decision | Choice | Rationale | Alternatives rejected |
|----|----------|--------|-----------|------------------------|
| NFR3.1 | Summary HTTP | Next.js Route Handlers `GET /api/summaries/daily|weekly` (C4) | Contract C4; brownfield REST. | Separate summary microservice. |
| NFR3.2 | Task reads | U3 C8 helpers only | BR6.4; no Task Prisma. | Direct Prisma Task. |
| NFR3.3 | Authorization | U2 C7 `authorize` on every GET | NFR4 / FR4. | Ad-hoc owner checks. |
| NFR3.4 | Narrative | Existing LangGraph/Bedrock helper with injectable mock for tests | AC4.1.2–AC4.1.3; unit-of-work. | Always-local template narrative only. |
| NFR3.5 | Response shape | Align to C4 Summary counts + narrative + bedrockError; drop open `userId` | BR6.6 / C4. | Keep open userId forever. |
| NFR3.6 | Validation | Zod for `subjectUserId` | Team Code Style. | Manual checks only. |
| NFR3.7 | UI | App Router `/summaries/daily|weekly` under AppShell | S4; US4.1. | Standalone SPA. |
| NFR3.8 | Tests | Vitest API/unit for authorize, zeros, Bedrock fail, C8 aggregate | test-after. | E2E-only. |
| NFR5.5 | Delivery | Embedded in same Next.js process | unit-of-work Embedded; NFR5. | Separate worker for summaries. |

## Stack boundary

U6 may depend on: Next.js routes, Zod, Vitest, U2 session+authorize, U3 C8, Bedrock/LangGraph client, U7 logger, U1 AppShell.  
U6 must not own: Task CRUD, digests, auth schema, health route, hardcoded AWS keys.
