# Unit Test Instructions

**Methodology:** test-after  
**Test strategy:** Minimal  
**Unit under construction:** Zero-Unit (greenfield application)

## Testing Contract

| Field | Value |
|-------|--------|
| Methodology | test-after |
| Strategy | Minimal |
| Depth | poc |
| Runner | Vitest |
| Unit-scoped command | `npm test -- --run` (exact command recorded after bootstrap) |

### Per requirement (Minimum Coverage Matrix — Minimal)

| ID | Requirement | Unit tests (minimum) |
|----|-------------|----------------------|
| FR1 | Tasks | Create/list/update/complete/delete; overdue detection when `due_date` &lt; today and status pending |
| FR2 | Reminders | In-app pending/overdue selection; digest payload includes pending titles; no digest when no pending |
| FR3 | Summaries | Daily/weekly aggregation of completed + pending counts; Bedrock failure returns structured data without narrative |
| FR4 | Multi-user | Scoped task reads by `userId`; picker list returns other users |
| FR5 | Auth | Register rejects duplicate email; sign-in rejects bad password; session required for task APIs |
| NFR1 | Ops | `/api/health` returns 200 with DB connectivity flag |
| NFR2–3 | Persistence / stack | Repository persists and reloads a task round-trip |

## Checkbox → test instructions

### Project structure / production configuration skeleton
- No unit tests (scaffold only). Verify app boots with placeholder env.

### Bootstrap test runner
- Confirm `npm test -- --run` exits 0 with an empty/smoke suite.

### Data model / database behavior — implement then test
- Migrate creates `users`, `tasks`, `reminder_runs`.
- Insert user + task; assert columns and FK; overdue query returns only pending past-due rows.

### Repository / data access — implement then test
- CRUD: create, getByUser, update status/title/due_date, delete.
- Completing a task sets `completed_at`; reopening clears it.

### Business logic — implement then test
- Password hash is not stored plaintext; verify fails for wrong password.
- Reminder eligibility: pending and overdue only.
- Summary windows: daily = UTC calendar day; weekly = Mon–Sun UTC.
- Bedrock mock throw → summary service still returns counts/lists and sets `narrative: null` + error flag.

### API / endpoint — implement then test
- Unauthenticated task routes → 401.
- Authenticated create/list/update/delete task → 2xx and body shape.
- Digest trigger with pending tasks → 200 and email service called once (mock).
- Health → 200 JSON `{ status, database }`.

### Frontend behavior — implement then test
- Task list renders `data-testid` rows after create (component/integration with mocked API).
- User toggle changes fetched `userId` query param.
- Reminder banner visible when pending/overdue mock returns items.

### Environment/build configuration
- No unit tests; smoke that health and logs emit JSON lines in dev script.

### Documentation and traceability
- No unit tests; artifacts present and IDs match plan.

## Execution rule

For every `… — implement` checkbox: implement first, then write and run the paired `… — write and run its tests` checkbox before moving on. Do not mark a pair done until the unit-scoped command is green for that layer.
