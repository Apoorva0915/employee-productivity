# Code Summary — u5-matcher-advisor

## Delivered

- Matcher service (`src/lib/forecaster/matcher.ts`): C9 `matchSubmittedForecasts` and `loadMatcherResult` read active projects and latest submitted forecasts, expand demand and releases per person, pair Redeploy → Reskill (with adjacency effort and difficulty) → Unclassified → Hire with deterministic ordering, group identical pairings, and expose leftover releases. The matcher stores nothing in PostgreSQL.
- Advisor service (`src/lib/forecaster/advisor.ts`): builds an aggregated prompt from matcher counts only, validates personal data before Gemini, parses draft JSON (summary, recommendations, training outline), and runs drafts through an injectable invoker with a 30-second timeout.
- Advisor persistence (`src/lib/forecaster/advisor-store.ts`): Prisma models `AdvisorRun`, `AdvisorDecision`, and `AiLogEntry` (migration `prisma/migrations/20261224120000_u5_matcher_advisor`); transactional rate limit (5 runs in 10 minutes), run completion, single decision per run with row lock, and insert-only AI log rows for the existing Audit & AI log provider.
- Registry wiring (`src/lib/forecaster/register-contributions.ts`): registers `matchSubmittedForecasts` on the matcher slot and `listAiLogEntries` on the AI log provider at startup.
- Routes: `GET /api/forecaster/matcher`, `POST /api/forecaster/advisor/runs`, `POST /api/forecaster/advisor/runs/{runId}/decision`. Session check, then `authorizePage` for the advisor page (Management and System Admin). 401, 403, 400 (personal data), 409 (conflict), 429 (rate limit), and 503 `application/problem+json` for catalog, forecast, or advisor-unavailable cases. Matcher route logs elapsed milliseconds and over-budget warnings.
- Screen: `AdvisorScreen` on `/advisor` shows matcher results for all window months, leftover releases, drafting and review states, rate-limit and unavailable copy, and separate Accept, Accept with edits, Reject, and Retry actions with `data-testid` hooks. Skills and draft text render as plain text.

## Tests

Unit command:

```bash
npx vitest run src/lib/forecaster/matcher.test.ts src/lib/forecaster/advisor.test.ts src/lib/forecaster/advisor-store.test.ts src/app/api/forecaster/matcher-advisor-routes.test.ts src/app/api/forecaster/matcher-latency.test.ts src/app/advisor/advisor.component.test.tsx
```

Result: 6 files, 53 tests passed.

The matcher latency check uses in-memory fixtures for about 50 projects, 3 months, and about 10 rows per month, exercising real in-process matching on the route path. It is not a live-Postgres measurement. Demo seed was not run.

## Notes

- Accepting or rejecting an advisor draft does not change forecast rows.
- Gemini credentials are not written to the AI log, API bodies, or application logs.
- Forecast personal-data scanning applies to prompts, edited drafts, and AI log payloads.