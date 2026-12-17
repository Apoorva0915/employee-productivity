# Code Summary — u5-digest-worker

**Unit:** U5 `u5-digest-worker`  
**Stage:** code-generation  
**Methodology:** test-after

## What changed

- **C6 `POST /api/jobs/digest`:** Privileged digest job entry. Compares `X-Job-Token` to env `DIGEST_JOB_TOKEN` (fail closed if unset/empty; timing-safe compare). Deny → 401 problem+json and **never** call C9. Success → `runDailyDigest({ triggeredAt, jobId? })` → **202** `{ sent, skipped }`. C9 throw → 500 problem+json.
- **Session alone is never enough** (AC3.2.3 / BR5.1): middleware allowlists `/api/jobs/digest` so cron can hit without `epa_session`; privilege is enforced only by the job-token gate in-handler.
- **Observability:** structured logs for deny (`reason`), success (`sent`/`skipped`/`triggeredAt`), and C9 failure — never the raw token.
- **Config:** `DIGEST_JOB_TOKEN=` added to `.env.example`.

## Cron (09:00 UTC)

Host scheduler example (set a real token in the environment; do not commit it):

```bash
curl -X POST "http://localhost:3000/api/jobs/digest" \
  -H "X-Job-Token: $DIGEST_JOB_TOKEN" \
  -H "X-Job-Id: daily-0900-utc"
```

Schedule the invoke for **09:00 UTC** daily (BR5.4). No EventBridge/IaC this release.

## Files touched

| Area | Paths |
|------|--------|
| API | `src/app/api/jobs/digest/route.ts`, `route.test.ts` |
| Library | `src/lib/jobs/gate.ts`, `gate.test.ts`, `http.ts` |
| Middleware | `src/middleware.ts`, `src/middleware.test.ts` |
| Config | `.env.example` |

## Tests run

```text
npx vitest run src/lib/jobs src/app/api/jobs
→ 2 files, 11 passed

npx vitest run src/lib/jobs src/app/api/jobs src/middleware.test.ts
→ 3 files, 15 passed

npm test
→ 37 files, 149 passed
```

## Decisions

- Middleware public prefix for `/api/jobs/digest` is required so token-only cron is not blocked by the session cookie gate; auth remains JobTokenGate (not session).
- Pilot privilege matrix: all unprivileged callers (missing/wrong/unset token, session-only) return **401**.
- No Prisma schema changes (NFR2.1); send/skip/ReminderRun stay in U4 via C9.

## Deviations / blockers

- **`npm run lint`:** Next.js 15 may open interactive ESLint setup; lint not executed non-interactively.
- AC3.2.2 (skip empty digests) remains owned by `u4-reminders` via C9 — N/A in this Unit.
