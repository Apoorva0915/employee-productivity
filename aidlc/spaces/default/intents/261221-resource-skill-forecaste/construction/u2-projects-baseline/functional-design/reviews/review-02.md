## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-23T22:00:11Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/functional-design/functional-spec.md > Assumptions (settled for this Unit) [Q1]; aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/functional-design/rules.md > BR2.1 logic | The unit assumes monthly forecasting supplies status, submitted version, draft, no-change, and **net change** for month chips. BR2.1 requires showing submitted version, no-change, and net change on Project baseline (and richer list chips for AC2.1.6). Shared contract `MonthStatusView` (C8/C11) exposes status, submittedVersion, hasDraft, and noChange only—no net change—and C2 `ProjectSummary.months` requires only `month` and `status`. The functional spec does not state how u2 obtains net change or maps provider fields into HTTP responses. | Document the month-status integration end to end: invoke C11 (and any needed extension aligned with contract-summary), which fields appear on Projects vs Project baseline, and where net change comes from (provider field, derived value, or a contract update tracked in inception). | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/functional-design/functional-spec.md > Workflows > Show a project baseline (step 9); aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/functional-design/rules.md > BR2.5 logic | BR2.5 and the baseline workflow require **earlier stored months outside the forecast window** on Project baseline when a stored forecast exists, view-only. C11 `registerProjectMonthStatusProvider` is called with explicit `projectIds` and `months[]`; neither the workflows nor the API/hand-offs say how u2 discovers which out-of-window months to request or include, and C2 `ProjectBaseline` has no field for them (noted in inception contract review R-04). | Add a concrete integration rule: e.g. an in-process contract extension u3 exposes, or u2 passes an expanded month list returned by the provider, and how those months are rendered separately from window months without colliding with edit/forecast actions. | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/functional-design/functional-spec.md > Workflows > Demo seed (step 3) | Demo seed workflow step 3 names the technology catalog, Phoenix, and baseline only. Settled Q2 and BR2.6 also require seeding skill suggestions and directed adjacency pairs during the same seed pass. | Align the demo seed workflow (and optional hand-off to C10 seed contributor registration) with BR2.6 so implementers seed technologies, skill suggestions, adjacency, Phoenix, and baseline in one coordinated story. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/functional-design/functional-spec.md > API surface (behavioural) > `GET /api/forecaster/projects/{projectId}` | The baseline response includes window months and “stored months outside the forecast window,” but the spec does not say whether out-of-window months are merged into the same `months` array or returned under a separate property (for example `earlierMonths`). The UI workflow distinguishes “Earlier months” from window months; an ambiguous JSON shape forces guesswork when generating OpenAPI and the baseline page contract. | Name the response shape explicitly (one array vs two) and which months belong in each, consistent with how the baseline page partitions window vs earlier months. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/functional-design/functional-spec.md > Hand-offs | Inception `MonthStatusView` (C8/C11) still omits `netChange` while this design requires the registered provider to supply it. The functional spec assumes that field; a one-line hand-off that u3’s provider implementation (and the shared type) must expose optional `netChange` avoids u3 implementing only the narrower inception type. | Add a hand-off note that C11’s provider return aligns with the richer month payload documented here, including optional `netChange`, or reference the inception contract amendment that adds it. | New |

> R-01 Reviewer note: Assumptions [Q1], `rules.md` BR2.1, workflows, API surface, and hand-offs now document the month-status contribution end to end: window-month request, fields returned (including net change and no-change), omission behavior, and mapping into HTTP month entries for Projects and Project baseline.

> R-02 Reviewer note: Assumptions [Q1], workflow step 9, BR2.5, `GET /api/forecaster/projects/{projectId}`, and hand-offs state that the provider returns every stored month for the project (including outside the requested window), that non–Not started out-of-window months render under Earlier months as view-only, and that the forecast action stays on window months.

> R-03 Reviewer note: Demo seed workflow step 3 matches settled Q2 and BR2.6: technologies, skill suggestions, directed adjacency, Phoenix, baseline, then the ownership ask before monthly forecasting’s submission contribution.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| aidlc engine sensor-traceability | PASS (`findings_count`: 0) | All assigned acceptance criteria map to `BR2.x` rules; no orphans or invalid targets in `traceability.json`. |

### Summary

Iteration 2 closes all three prior Major gaps: month-status and net-change integration, earlier stored months via the provider, and the full demo seed pass. The design is implementable with two Minor clarifications on JSON shape for earlier months and explicit cross-reference for `netChange` on the C11 provider type.
