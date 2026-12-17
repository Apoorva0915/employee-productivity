# Reliability Design — u3-tasks

**Upstream:** `reliability-requirements.md` (NFR1.9–NFR1.12, NFR5.4), BR3.1, BR3.3, BR3.5–BR3.7, BR3.9.

## Failure modes

| Fault | Pattern | Outcome |
|-------|---------|---------|
| DB error on task path | Catch → problem details | HTTP 5xx; process stays up (NFR1.9) |
| Empty authorized list | Success empty | 200 `[]` / empty UI (NFR1.10 / BR3.3) |
| Blank title create | Validate before insert | 422; no Task row (NFR1.11 / BR3.1) |
| Missing / forbidden task mutate | Authorize + existence | 403 or 404 problem; no throw (NFR1.12) |
| U4 banner API down | Degrade host | Tasks CRUD unaffected; banner empty (BR3.9) |
| Pilot single host down | Outside Unit | NFR5.4 — no multi-AZ SLA |

## Consistency

- Create commits only after validation; complete sets `completedAt` in the same update as status.
- Delete is hard delete; subsequent list/C8 queries omit the row.
- Overdue never persisted — restart-safe because it is recomputed from `dueDate` + clock UTC.
