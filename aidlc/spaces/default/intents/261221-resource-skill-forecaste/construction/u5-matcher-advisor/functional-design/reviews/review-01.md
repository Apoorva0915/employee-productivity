## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-24T05:54:26Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/functional-design/rules.md > BR6.1 and BR6.5; aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/functional-design/functional-spec.md > Open the matcher steps 5–6 | When more than one unused release of the same role qualifies for Reskill or Unclassified, the design never defines which release is taken. BR6.5 and AC6.1.4 require bit-identical output for the same input; an unordered pool or implementation-defined iteration can pair differently on two runs or between this unit and the org report consumer of C9. | Add explicit, total ordering for choosing among eligible releases (for example extend the walk order to the release pool: month, project, role, technology, row-id, with defined tie-breaks within each level). State the same rule in BR6.1, the matcher workflow, and the C9 hand-off narrative so u4 and u5 share one algorithm. | New |
| R-02 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/functional-design/functional-spec.md > Open the matcher step 2; aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/functional-design/rules.md > BR6.5 | The matcher must use only active projects, but the workflow only calls for “latest submitted forecast of each active project” without saying how active projects are resolved before forecast reads. Contract C8 `listLatestSubmitted` is month-scoped and returns every project with a submitted version, including inactive rows in the current codebase shape. | Document the integration step: obtain the active project id set (aligned with Management/System Admin visibility and inactive exclusion from requirements), filter submitted forecasts to that set, then run matching. Reference the owning contract (C7 visible projects and/or C10 project activity provider) without duplicating u2’s rules. | New |
| R-03 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/functional-design/functional-spec.md > Open the matcher steps 3–4; aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/functional-design/rules.md > BR6.2 | Demand walk order lists month, project, role, technology, and row-id, but does not define sort keys at each level (forecast window month sequence, project ordering among ids, role ordering among the five enums, technology ordering, row-id ordering). `listLatestSubmitted` row order alone does not sort across project-month bundles. Two implementers can build different demand queues from the same submitted payload. | Specify the canonical flattening algorithm from `SubmittedForecast[]` into ordered demand and release persons, including ordering at every level named in the walk, so BR6.2 and C9 describe one sequence. | New |
| R-04 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/functional-design/functional-spec.md > Review an advisor draft; aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/functional-design/rules.md > BR7.2 and BR7.7 | BR7.7 covers a second decision on an already accepted, edited, or rejected run, but nothing defines `POST .../decision` when the run is still drafting, unavailable, or never received a valid draft. A client can call Accept on an unavailable run unless the API refuses it. | State refusal behaviour and HTTP status (for example 409 conflict or 400) for decisions against runs not in `PENDING_REVIEW`, including unavailable and in-flight runs, and align the advisor state machine with those guards. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| aidlc engine sensor-traceability | PASS (`findings_count`: 0) | All story-map acceptance criteria for this unit map to `BRx.y` targets present in `rules.md`. |
| aidlc engine sensor-required-sections | PASS on `functional-spec.md` | Required functional-spec sections are present. |
| aidlc engine sensor-upstream-coverage | PASS (`reason`: no upstream) | Sensor reported no upstream gaps for the scanned functional-design path. |

### Summary

Traceability and section structure pass, but the matcher algorithm is not fully specified enough to guarantee AC6.1.4 determinism or a single shared C9 result: release tie-breaking, active-project filtering, and input flatten ordering are open. Advisor decision rules also leave non-pending runs undefined.
