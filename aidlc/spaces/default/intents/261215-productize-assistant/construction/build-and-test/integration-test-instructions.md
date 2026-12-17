# Integration Test Instructions

**Strategy:** Standard  
**Scope:** classic (keep suite green; no extra floor)

## Framework

Vitest 3 + Testing Library + jsdom for component boundaries; injectable mocks for Prisma, Bedrock, SMTP, and C9.

## Key boundaries to keep green

| Boundary | Command / evidence |
|----------|-------------------|
| Auth / session / org (U2) | `npx vitest run src/lib/session.test.ts src/lib/auth src/lib/authorize.test.ts src/lib/org src/app/api/api.test.ts` |
| Tasks API (U3) | `npx vitest run src/lib/tasks src/lib/dates src/app/api/api.test.ts` |
| Reminders + email (U4) | `npx vitest run src/lib/reminders src/lib/email src/app/api/reminders src/app/api/api.test.ts` |
| Digest job → C9 (U5) | `npx vitest run src/lib/jobs src/app/api/jobs` |
| Summaries C4/C7/C8 (U6) | `npx vitest run src/lib/summaries src/app/api/summaries src/app/summaries src/app/api/api.test.ts` |
| Health / logger (U7) | `npx vitest run src/app/api/api.test.ts src/lib/logger.test.ts` |
| Shell UI (U1) | `npx vitest run src/components/shell` |

## Full assembled suite

```bash
npm test
```

## Expected

- All selected tests pass
- No live Postgres / E2E required this release (team Testing Posture)
- Component tests run under **jsdom** (DOM emulator), not a real browser engine
