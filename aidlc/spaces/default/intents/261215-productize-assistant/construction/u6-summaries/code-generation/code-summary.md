# Code Summary — u6-summaries

**Unit:** U6 `u6-summaries`  
**Stage:** code-generation  
**Methodology:** test-after

## What changed

- **C4 `GET /api/summaries/daily|weekly`:** Session + C7 `authorizeForSubject` (read) before aggregation; query param `subjectUserId` (defaults to session user). Flat C4 body: `completedCount`, `pendingCount`, `overdueCount`, `narrative`, `bedrockError` (+ additive lists/window fields for S4).
- **Legacy open `userId` ignored** as subject override; empty `subjectUserId` → 422.
- **C8 aggregator:** `aggregateSummaryForUser` uses `listTasksForUser` + `listPendingOverdue` only (no Prisma Task in U6). Completed = in UTC window; pending = full backlog; overdue = C8 UTC rule.
- **NarrativePort:** `setNarrativePort` injectable; default LangGraph/Bedrock; on fail keep counts + `bedrockError: true` (AC4.1.3).
- **S4 pages:** Fetch with `subjectUserId`; render C4 counts; bedrockError banner.

## Files touched

| Area | Paths |
|------|--------|
| API | `src/app/api/summaries/daily/route.ts`, `weekly/route.ts`, `route.test.ts` |
| Library | `src/lib/summaries/aggregator.ts`, `gate.ts`, `http.ts`, `service.ts` |
| UI | `src/app/summaries/daily/page.tsx`, `weekly/page.tsx` |
| Tests | `aggregator.test.ts`, `gate.test.ts`, `service.test.ts`, `page.summaries.test.ts` |

## Tests run

```text
npx vitest run src/lib/summaries src/app/api/summaries src/app/summaries src/app/api/api.test.ts
→ 6 files, 35 passed

npm test
→ 35 files, 137 passed
```

## Decisions

- Reused U3 `authorizeForSubject` from `src/lib/tasks/gate.ts`.
- Kept optional `completed` / `pending` list arrays on the flat response for S4 while productizing required C4 count fields.
- No Prisma migrations (WorkSummary non-persisted).

## Deviations / blockers

- **`npm run lint`:** Next.js 15 may open interactive ESLint setup (no eslint config); lint not executed non-interactively.
- **User-owned files:** `.env.example` unchanged (`BEDROCK_*` / `AWS_*` already documented). `prisma/schema.prisma` untouched.
