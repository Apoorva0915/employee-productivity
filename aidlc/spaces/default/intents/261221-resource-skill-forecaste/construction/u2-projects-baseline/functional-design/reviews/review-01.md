## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-23T21:52:02Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/functional-design/functional-spec.md > Assumptions (settled for this Unit) [Q1]; aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/functional-design/rules.md > BR2.1 logic | The unit assumes monthly forecasting supplies status, submitted version, draft, no-change, and **net change** for month chips. BR2.1 requires showing submitted version, no-change, and net change on Project baseline (and richer list chips for AC2.1.6). Shared contract `MonthStatusView` (C8/C11) exposes status, submittedVersion, hasDraft, and noChange only—no net change—and C2 `ProjectSummary.months` requires only `month` and `status`. The functional spec does not state how u2 obtains net change or maps provider fields into HTTP responses. | Document the month-status integration end to end: invoke C11 (and any needed extension aligned with contract-summary), which fields appear on Projects vs Project baseline, and where net change comes from (provider field, derived value, or a contract update tracked in inception). | New |
| R-02 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/functional-design/functional-spec.md > Workflows > Show a project baseline (step 9); aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/functional-design/rules.md > BR2.5 logic | BR2.5 and the baseline workflow require **earlier stored months outside the forecast window** on Project baseline when a stored forecast exists, view-only. C11 `registerProjectMonthStatusProvider` is called with explicit `projectIds` and `months[]`; neither the workflows nor the API/hand-offs say how u2 discovers which out-of-window months to request or include, and C2 `ProjectBaseline` has no field for them (noted in inception contract review R-04). | Add a concrete integration rule: e.g. an in-process contract extension u3 exposes, or u2 passes an expanded month list returned by the provider, and how those months are rendered separately from window months without colliding with edit/forecast actions. | New |
| R-03 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/functional-design/functional-spec.md > Workflows > Demo seed (step 3) | Demo seed workflow step 3 names the technology catalog, Phoenix, and baseline only. Settled Q2 and BR2.6 also require seeding skill suggestions and directed adjacency pairs during the same seed pass. | Align the demo seed workflow (and optional hand-off to C10 seed contributor registration) with BR2.6 so implementers seed technologies, skill suggestions, adjacency, Phoenix, and baseline in one coordinated story. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| required-sections | PASS | Stage markdown structure present for u2 functional-design artefacts. |
| upstream-coverage | could-not-run (script-error: exit-1) | Manually checked story map (US2.1, US2.2, US11.1 U2 rows) and requirements FR2/FR11 against entities, rules, and traceability; no orphan AC rows in traceability.json. |
| traceability | PASS | All 13 upstream ACs mapped to BR2.x; BR2.12 and BR2.13 explained in reverse. |
| linter | not-applicable | No TypeScript/JavaScript snippets under the functional-design output path. |
| type-check | not-applicable | No TypeScript snippets under the functional-design output path. |

### Summary

Entity model, authorization, demo seed boundaries, and story traceability are coherent with unit-of-work and stories, but month-status integration (net change, richer chips, and out-of-window months on baseline) is underspecified against the shared C11/C2 contracts, which will block a straight implementation without further design decisions.
