## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-17T07:14:32Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261215-productize-assistant/construction/u6-summaries/functional-design/functional-spec.md > WF1/WF2 step 4; entities.md > SummaryWindow | `SummaryWindow` and workflows name daily/weekly UTC windows but no rule defines inclusive bounds (calendar day vs rolling 24h; weekly Monday–Sunday UTC vs rolling 7d) or how `completedCount`, `pendingCount`, and `overdueCount` are derived from C8 (`completedAt` in window vs all pending vs `listPendingOverdue` only). Brownfield tests pin Monday–Sunday weekly and daily UTC helpers, yet this unit’s design leaves implementers to guess and risks drifting from AC4.1.1 “for that window.” | Add a calculation rule (or extend BR6.4) stating window boundaries and count formulas aligned with brownfield `dailyWindowUtc` / `weeklyWindowUtc` (or an explicit change with rationale); reference C8 calls per count. | New |
| R-02 | Major | aidlc/spaces/default/intents/261215-productize-assistant/construction/u6-summaries/functional-design/functional-spec.md > WF3 | AC4.1.3 requires counts and lists to remain visible when Bedrock fails; WF3 only mandates rendering counts and a narrative error banner. `entities.md` allows optional list payloads but does not normatively tie list display to C4 HTTP vs C8 vs embedded lists, so codegen may ship count-only UI and miss list preservation. | Extend WF3 (and traceability if needed) to state whether lists come from C4 optional fields, inline in Summary, or a parallel authorized C2 fetch—and that Bedrock failure must not suppress them. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/construction/u6-summaries/functional-design/traceability.json > coverage | Session gate BR6.1 is reverse-mapped only to AC4.1.1, which does not state unauthenticated access; 401 behaviour is cross-cutting (e.g. AC1.2.3) and absent from `upstream_ids`, weakening audit of session+C7 focus. | Add an explicit trace row for BR6.1 to the applicable auth AC or document in traceability that C4 401 is satisfied via BR6.1 + contract C4. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/construction/u6-summaries/functional-design/rules.md > BR6.2 | BR6.2 prose uses `authorize(actor, subject, read)` while C7 exports `authorize({ actorUserId, targetUserId, action })`; behaviour matches but names differ from the shared contract. | Align BR6.2 logic wording with C7 parameter names to avoid adapter mistakes in codegen. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/construction/u6-summaries/functional-design/rules.md > BR6.6 | “Ignore or reject legacy open userId” is underspecified for brownfield cutover (`userId` query still in POC routes). | State productized behaviour (422/400 vs silent ignore) or defer with a single chosen default in the codegen plan referenced from functional-spec. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| (none listed for functional-design stage) | N/A | No stage-mandated validators; cross-checks performed manually against `contract-summary.md` C4/C7/C8 and `stories.md` US4.1. |

### Summary

Session-before-C7-before-C8, C8-only task reads, `subjectUserId`, Bedrock degradation with HTTP 200, and zero-count success are consistently specified and match C4. The two major gaps are unspecified window/count aggregation rules and incomplete WF3 coverage for AC4.1.3 list preservation; addressing them in-codegen is straightforward given brownfield behaviour, so the design is implementable with those clarifications.
