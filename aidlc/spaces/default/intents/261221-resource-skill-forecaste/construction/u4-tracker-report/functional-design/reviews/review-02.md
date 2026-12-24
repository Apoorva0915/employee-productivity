## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-24T03:21:26Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u4-tracker-report/functional-design/functional-spec.md > State machine | One shared state machine drives both screens, but the Empty transition is defined only as "no submitted forecast matches the filters" (mermaid and text fallback). The Submission tracker empty state in Screen states is "No active projects.", which is unrelated to submitted forecasts. Implementing Empty from this diagram will mis-handle the tracker. | Split tracker and org-report read lifecycles, or define separate Empty guards and messages per screen in the state machine and workflows. | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u4-tracker-report/functional-design/entities.md > MatcherSlot; functional-spec.md > Hand-offs | MatcherSlot with `registered` and "the skill matcher fills it later" does not match the approved contract: C9 is a direct in-process `matchSubmittedForecasts(submitted)` from u5-matcher-advisor to u4-tracker-report, and C10 registers only the navigation count provider from this unit, not a matcher slot. Nothing in the artifacts says when `registered` becomes true or how u5 attaches. | Replace the slot fiction with the C9 call sequence (load submitted forecasts, invoke matcher, apply view and filters to demand), or document a concrete registration hook aligned with contract-summary C9 and C10. | Unresolved |
| R-03 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u4-tracker-report/functional-design/functional-spec.md > Open the org report; rules.md > BR5.4 | Shared inception `components.md` (Reporting behaviour) and contract-summary C4 require computing the hire-versus-reskill signal on all submitted rows first, then applying period and filters to demand. Workflows and BR5.4 describe the four labels and that they sum to filtered additions but never state that ordering. Filtering before matching would change pairing and break FR5.4 and FR6 relative to the contract. | Add an explicit ordered step: run the matcher on the full latest-submitted set for the window, then aggregate and filter for the active view before building HireSignal. | Resolved (reviewer) |
| R-04 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u4-tracker-report/functional-design/entities.md > OrgReport | The OrgReport entity lists only top-level totals and filter fields. Contract-summary C4 `OrgReport` requires `filters`, `signal`, `byRole`, `byTechnology`, `monthByMonth`, and `lines` (with `ReportLine` fields including `probability` and `reason`). The entity model cannot be implemented as the API response without inventing structure. | Extend OrgReport (or add child entities) so every required response section and line attributes from C4 appear in the YAML source-of-truth with cardinality and types. | Resolved (reviewer) |
| R-05 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u4-tracker-report/functional-design/rules.md > BR4.4 vs org report rules; functional-spec.md > Open the org report | BR4.4 and the tracker workflow state 401, 403 for no persona, and refused roles. Org report workflows only refuse Project Manager with 403. Requirements FR5 and contract C4 allow Management and System Admin and imply the same session checks as other forecaster routes. Report and CSV routes lack a matching authorization rule. | Add an org-report authorization rule (and workflow steps) mirroring BR4.4: Management and System Admin allowed; Project Manager, NONE persona, and unauthenticated callers refused with 403 or 401 and no data. | Resolved (reviewer) |
| R-06 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u4-tracker-report/functional-design/functional-spec.md > API surface (behavioural) | The spec documents 503 with no tracker or report data for database failure and for registered matcher failure. Contract-summary C4 OpenAPI for `GET /api/forecaster/tracker`, `GET /api/forecaster/report`, and `GET /api/forecaster/report.csv` lists only 200, 400, 401, and 403 — not 503 or `application/problem+json` Unavailable — while shared conventions define 503 for database failure. | Align the behavioural API with C4: either add Unavailable responses on those paths in the contract narrative referenced by this unit, or constrain this unit's documented status codes to what C4 exposes and route matcher failures through the agreed mechanism. | Unresolved |
| R-07 | Minor | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u4-tracker-report/functional-design/functional-spec.md > Open the org report | Submitted lines must match contract `ReportLine` (month, project, role, technology, skills, change, probability, reason). The workflow mentions submitted lines and totals but not probability or reason on each line. | State that each submitted line carries probability and reason as in C4 when building the report and CSV. | Resolved (reviewer) |
| R-08 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u4-tracker-report/functional-design/functional-spec.md > Assumptions (settled for this Unit) [Q1]; aidlc/spaces/default/intents/261221-resource-skill-forecaste/inception/delivery-planning/risk-and-sequencing-rationale.md > DAG respect | Functional design [Q1] and BR5.4 say an empty matcher slot still returns a full hire signal with every filtered addition as Unclassified. Approved delivery sequencing text says that until the matcher provider is registered, the org report says the hire-versus-reskill signal is unavailable. A B4-only build has two incompatible empty-slot behaviours. | Reconcile with delivery planning (update risk-and-sequencing rationale or cite an explicit supersession), and state one empty-slot UI and API behaviour in functional-spec assumptions and workflows. | New |

> R-01 Reviewer note: Separate tracker and org-report state diagrams and screen-state tables; tracker Empty is "No active projects." and report Empty is filter-specific.

> R-02 Reviewer note: C9 call ordering is documented, but `MatcherSlot.registered` still has no registration hook or startup sequence; contract-summary C10 lists only `registerNavigationCountProvider`, not a matcher attachment API.

> R-03 Reviewer note: Workflow step 3 and BR5.4 state matcher-on-full-set before view and filters.

> R-04 Reviewer note: `OrgReport` entity now includes filters, signal, byRole, byTechnology, monthByMonth, lines, and `ReportLine` carries probability and reason.

> R-05 Reviewer note: BR5.10 and org-report/CSV workflows mirror BR4.4 for 401/403 and refused roles.

> R-06 Reviewer note: C4 path OpenAPI still omits 503 on tracker/report/CSV; functional-spec adds matcher 503, which is not in the global 503 row (database and advisor draft only).

> R-07 Reviewer note: Workflow step 7 and CSV step 2 name probability and reason on each submitted line.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| required-sections (entities.md) | passed | Structure meets functional-design section expectations for entities. |
| required-sections (rules.md) | passed | Structure meets functional-design section expectations for rules. |
| required-sections (functional-spec.md) | passed | Structure meets functional-design section expectations for functional-spec. |
| upstream-coverage (functional-spec.md) | passed | Declared upstream acceptance coverage is present on the review artifact. |
| traceability (traceability.json) | passed | Traceability JSON validates for this stage and unit. |

### Summary

Iteration 2 fixes the split state machines, org-report payload model, matcher-before-filter ordering, authorization, and line-level probability or reason, but three Major gaps remain: matcher attachment is still underspecified versus C9/C10, HTTP 503 behaviour on report routes is not grounded in C4 or the global status table (including matcher failure), and empty-slot signal behaviour conflicts with approved delivery-planning text.
