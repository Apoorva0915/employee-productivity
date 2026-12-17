# Tech Stack Decisions — u2-foundation

**Upstream:** `technology-stack.md` (codekb), `requirements.md` (NFR3, NFR4, NFR5), C1, C7, functional-spec, team Code Style.

| ID | Decision | Choice | Rationale | Alternatives rejected |
|----|----------|--------|-----------|------------------------|
| NFR3.1 | Auth HTTP surface | Next.js App Router Route Handlers under `/api/auth/*` and `/api/org/*` | Matches brownfield REST JSON and C1 paths. | Separate auth microservice — splits pilot deploy. |
| NFR3.2 | Session | Signed cookie session (iron-session or equivalent) with required SESSION_SECRET | POC already cookie-based; fail-closed secret aligns AC7.1.3. | JWT in localStorage — XSS exposure; Redis session store — overkill for NFR5. |
| NFR3.3 | Password hashing | Modern password hash (e.g. bcrypt / scrypt / argon2 via existing or small dep) | NFR4.2 irreversible hashes. | Plaintext or reversible encryption. |
| NFR3.4 | SSO | Generic OIDC authorization-code flow via env (issuer, client id/secret, redirect) | FR5.2; Cognito Hosted UI or enterprise OIDC without dual code paths. | SAML-only first — heavier for pilot; hardcoded Cognito SDK paths. |
| NFR3.5 | Authorize port | Shared TypeScript module exporting `authorize` (C7) | Contract Q3; feature Units import same module. | Per-route ad-hoc role checks only — drifts from C7. |
| NFR3.6 | Persistence | Prisma + PostgreSQL User / ManagerReportee | NFR2; brownfield Prisma. | Separate auth DB. |
| NFR3.7 | Validation | Zod at JSON boundaries | Team Code Style. | Manual ad-hoc checks only. |
| NFR3.8 | Tests | Vitest API/unit tests for register/login/lockout/authorize/org; mock Prisma/OIDC | Team Testing Posture test-after. | E2E-only for auth — slower feedback. |
| NFR5.5 | Delivery | Embedded in the same Next.js process | unit-of-work Embedded; NFR5. | Standalone auth service. |

## Stack boundary

U2 may depend on: Next.js route handlers, iron-session (or equiv), password hash lib, OIDC client lib, Prisma, Zod, Vitest, U1 shells for pages, U7 logger.  
U2 must not own: health route, task schema beyond User/ManagerReportee, Bedrock, digest worker, AppShell chrome tokens (U1).
