# Unit Test Instructions — u6-summaries

## Framework

- **Runner:** Vitest 3 (existing)  
- **Pattern:** Colocated `*.test.ts` / extend `src/app/api/api.test.ts`; mock C8, `authorize`, Bedrock/LangGraph  
- **Methodology:** test-after — implement each layer, then write/run its tests

## How to run THIS UNIT’s tests

Exact unit-scoped command:

```bash
npx vitest run src/lib/summaries src/app/api/summaries src/app/summaries src/app/api/api.test.ts
```

Also verify the wider suite before handoff:

```bash
npm test
```

## Coverage targets

- **Strategy:** Standard — 5–8 tests per major module (aggregator, authorize gate, C4 GET daily/weekly, NarrativePort, S4 smoke) + happy path + ≥2 edge cases each.  
- **Classic scope floor:** no numeric line-coverage floor; keep existing suite green.

## Suggested cases

| Module | Cases |
|--------|--------|
| Aggregator | Daily window completedCount; pendingCount = full backlog |
| Aggregator | Overdue via C8/UTC rule; zeros → all counts 0 |
| Aggregator | No `prisma.task` usage in U6 module (C8 mocks only) |
| Authorize | Missing session → 401 problem+json |
| Authorize | Peer subjectUserId → 403; no counts/titles |
| Authorize | Manager read allow → summary for reportee |
| Validation | Empty subjectUserId → 422 |
| GET C4 | Self daily/weekly 200 with C4 count fields |
| GET C4 | Open `userId` alone does not override subject (ignored) |
| Narrative | Bedrock fail → 200 + counts unchanged + bedrockError true |
| Narrative | Bedrock OK → narrative string; bedrockError false |
| S4 pages | Fetch uses `subjectUserId`; bedrockError banner testid present |
