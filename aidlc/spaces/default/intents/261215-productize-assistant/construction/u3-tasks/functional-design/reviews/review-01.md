## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-16T11:45:46Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261215-productize-assistant/construction/u3-tasks/functional-design/functional-spec.md > Hand-offs | Inception contract **C8** (task query port: `listTasksForUser`, `listPendingOverdue` for u4-reminders and u6-summaries) is owned by u3-tasks per `contract-summary.md`, but functional-spec hand-offs and workflows only describe browser HTTP (C2) and C7. `components.md` expects TaskManagement to supply pending/overdue semantics to consumers; omitting C8 risks implementing REST only and breaking U4/U6 integration. | Add a hand-off row and a short workflow or subsection: export C8 module, reuse BR3.2 UTC overdue rules in `listPendingOverdue`, and note callers must authorize via C7 before invoke (per C8 notes). | New |
| R-02 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/construction/u3-tasks/functional-design/rules.md > BR3.2 | C2 `Task` schema includes a required `overdue` boolean on list responses; BR3.2 describes computation but neither `entities.md` nor BR3.2 explicitly names that API field, so HTTP projection vs persistence can drift. | State in BR3.2 (or entities summary) that list/get responses expose `overdue` per C2, computed only for pending tasks with dueDate before start of today UTC. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/construction/u3-tasks/functional-design/functional-spec.md > WF4 — Reminder banner host | WF4 says the page fetches U4’s reminder API for the authorized subject but does not name C3 `GET /api/reminders` or align `subjectUserId` with the manager reportee picker (WF3). WF3 mentions banner “as for self” without tying picker selection to reminder fetch. | Extend WF4 (and optionally WF3 step 3) with C3 path, same `subjectUserId` as task list, and hide banner when the payload has no items (AC3.1.2 UI behavior on S2). | New |
| R-04 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/construction/u3-tasks/functional-design/rules.md > BR3.4 / BR3.5 | BR3.4 limits edit to pending tasks; BR3.5 allows “403 or no-op as appropriate” on non-pending complete. C2 patch/complete do not document idempotency or completed-task edit outcomes. | Clarify violation behaviour: PATCH on completed task (403 vs 422), and second complete on completed task (idempotent 200 vs 403). | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| aidlc engine sensor-traceability (functional-design, u3-tasks) | PASS (`pass: true`, 0 gaps, 0 orphans) | All story-map ACs for u3-tasks map to BR3.1–BR3.9; BR targets exist in `rules.md`. |

### Summary

Task entity, BR3.x, C7 gating, manager read-only mutate, reportees picker (C1/U2), and UTC overdue semantics are coherent with `unit-of-work.md`, stories, and C2/C7. The main implementability gap is the missing C8 task-query port in the behavioural spec; remaining items tighten API/reminder UI alignment with C2/C3 and edge-case mutate behaviour.
