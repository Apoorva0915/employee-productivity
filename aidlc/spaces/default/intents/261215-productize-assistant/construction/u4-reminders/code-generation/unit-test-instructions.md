# Unit Test Instructions — u4-reminders

## Framework

- **Runner:** Vitest 3 (existing)  
- **Pattern:** Colocated `*.test.ts` / extend `src/app/api/api.test.ts`; mock Prisma, `authorize`, EmailPort  
- **Methodology:** test-after — implement each layer, then write/run its tests

## How to run THIS UNIT’s tests

Exact unit-scoped command:

```bash
npx vitest run src/lib/reminders src/lib/email src/app/api/reminders src/app/api/api.test.ts
```

Also verify the wider suite before handoff:

```bash
npm test
```

## Coverage targets

- **Strategy:** Standard — 5–8 tests per major module (projector, authorize gate, C3 GET, C9 digest, EmailPort) + happy path + ≥2 edge cases each.  
- **Classic scope floor:** no numeric line-coverage floor; keep existing suite green.

## Suggested cases

| Module | Cases |
|--------|--------|
| Projector | Empty pending → `{ items: [] }` |
| Projector | Maps `taskId`/`title`/`overdue` from C8 |
| Authorize | Missing session → 401 problem+json |
| Authorize | Peer subjectUserId → 403; no items |
| Authorize | Manager read allow → items for reportee |
| GET C3 | Self GET 200 with items shape |
| Blast route | `POST /api/reminders/digest` removed / not callable |
| Digest C9 | Zero pending → skip (no email, no ReminderRun) |
| Digest C9 | Send then ReminderRun; payloadSummary titles only |
| Digest C9 | Same UTC day rematch → skip second send |
| Digest C9 | Failed send → no ReminderRun; loop continues |
| EmailPort | Injectable mock used in tests; env config path documented |
