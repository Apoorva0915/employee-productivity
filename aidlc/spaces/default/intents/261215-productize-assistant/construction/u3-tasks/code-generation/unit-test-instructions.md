# Unit Test Instructions — u3-tasks

## Framework

- **Runner:** Vitest 3 (existing)  
- **Pattern:** Colocated `*.test.ts` / extend `src/app/api/api.test.ts`; mock Prisma + `authorize`  
- **Methodology:** test-after — implement each layer, then write/run its tests

## How to run THIS UNIT’s tests

Exact unit-scoped command:

```bash
npx vitest run src/lib/tasks src/lib/dates src/app/api/tasks src/app/api/api.test.ts
```

Also verify the wider suite before handoff:

```bash
npm test
```

## Coverage targets

- **Strategy:** Standard — 5–8 tests per major module (repository/C8, overdue, task APIs, UI smoke) + happy path + ≥2 edge cases each.  
- **Classic scope floor:** no numeric line-coverage floor; keep existing suite green.

## Suggested cases

| Module | Cases |
|--------|--------|
| Overdue projector | Pending + dueDate before today UTC → overdue true |
| Overdue projector | Pending due today/future or completed → overdue false |
| Repository / C8 | `listTasksForUser` filters by userId |
| Repository / C8 | `listPendingOverdue` only pending past due |
| Create validation | Blank/whitespace title → 422; no insert |
| GET list self | 200 tasks with overdue field; empty → `[]` |
| GET subjectUserId | authorize deny → 403 empty (no titles) |
| GET subjectUserId | manager read allow → reportee tasks |
| POST create | Owner always session user (ignore body userId) |
| PATCH/complete/DELETE | Owner success; manager/peer → 403 |
| Complete | Sets status completed + completedAt |
| Delete | 204; gone from subsequent list |
