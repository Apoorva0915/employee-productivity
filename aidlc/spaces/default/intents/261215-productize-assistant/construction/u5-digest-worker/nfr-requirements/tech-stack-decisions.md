# Tech Stack Decisions — u5-digest-worker

**Upstream:** `technology-stack.md` (codekb), `requirements.md` (NFR3, NFR5), C6, C9, functional-spec, team Code Style.

| ID | Decision | Choice | Rationale | Alternatives rejected |
|----|----------|--------|-----------|------------------------|
| NFR3.1 | Job HTTP | Next.js Route Handler `POST /api/jobs/digest` (C6) | Contract prefers HTTP job for pilot; same codebase. | CLI-only entry without HTTP (deferred unless ops demands). |
| NFR3.2 | Privilege | Header `X-Job-Token` vs env `DIGEST_JOB_TOKEN` | C6 securityScheme; BR5.1–BR5.2. | Session-cookie privilege; shared “admin” user password. |
| NFR3.3 | Digest execution | In-process call to U4 C9 `runDailyDigest` | Contract C9; no duplicate send loop. | Reimplement email/ReminderRun in U5. |
| NFR3.4 | Schedule | External cron/operator hits C6 at 09:00 UTC | BR5.4; U5 owns entry not OS cron. | In-process node-cron only (optional later). |
| NFR3.5 | Response | `202` + `{ sent, skipped }` on success | C6. | Always `200`; fire-and-forget without counts. |
| NFR3.6 | Errors | RFC 7807 problem+json for 401/403/5xx | Team HTTP edge convention. | Bare text errors. |
| NFR3.7 | Tests | Vitest: missing token, wrong token, session-only **401** (pilot privilege matrix), C9 mock success/fail | Team Testing Posture; aligns security-design 401 matrix (C6 rule 6 “forbidden” satisfied by deny-before-C9). | Manual cron-only verification. |
| NFR5.5 | Packaging | Same repo; optionally separately runnable process | unit-of-work hybrid worker. | Separate microservice repo. |

## Stack boundary

U5 may depend on: Next.js route handlers, Zod (if needed), Vitest, U4 `runDailyDigest`, U7 logger, env `DIGEST_JOB_TOKEN`.  
U5 must not own: ReminderRun schema, SMTP, Task queries, AppShell, browser session auth as job privilege.
