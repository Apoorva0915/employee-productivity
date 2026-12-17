# Reliability Requirements — u3-tasks

**Upstream:** `functional-spec.md` (WF1–WF4), `rules.md`, `requirements.md` (NFR1, NFR5), C2, C7.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR1.9 | DB errors on task paths shall return problem details, not crash the process. | Caught Prisma/DB errors → 5xx problem JSON; process continues. | Fault injection / mock. | NFR1, Construction Error Handling |
| NFR1.10 | Empty authorized list is a success, not a failure. | `GET /api/tasks` → 200 `[]` / empty UI (BR3.3); never 404 for “no tasks”. | API + UI test. | BR3.3, AC2.1.3 |
| NFR1.11 | Partial validation failure shall not create orphan Task rows. | Blank title → 422 and no insert (BR3.1). | API test. | BR3.1, AC2.1.1 |
| NFR1.12 | Complete/delete against missing or unauthorized task shall not throw uncaught. | 404 or 403 problem details; no process abort. | API tests. | C2, BR3.5–BR3.7 |
| NFR5.4 | Pilot availability posture. | No multi-AZ task SLA; single Compose + app process (NFR5). | Affirmed practices. | NFR5 |

## Fault tolerance summary

| Fault | Expected behaviour |
|-------|-------------------|
| DB down during list/create | 5xx problem; process up |
| Unauthorized subjectUserId | 403; no task payload |
| Empty task set | 200 `[]` / empty UI |
| Banner U4 API unavailable | Tasks CRUD still works; banner degrades empty (BR3.9 host) |
