## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-15T20:12:45Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261215-productize-assistant/construction/u2-foundation/functional-design/entities.md > User (failedLoginCount, lockedUntil); rules.md > BR2.6; functional-spec.md > WF2 | AC1.2.2 requires five failed attempts **within 15 minutes**, but the model stores only a scalar `failedLoginCount` with no per-attempt timestamps or window decay. WF2 increments the counter on every failure without defining how attempts outside the window are excluded, so implementers can lock too early or too late. | Specify lockout evaluation (e.g. store last-failure time + count in window, or append attempt timestamps) and align WF2/BR2.6/state machine with that algorithm. | New |
| R-02 | Major | aidlc/spaces/default/intents/261215-productize-assistant/inception/contract-design/contract-summary.md > C7; construction/u2-foundation/functional-design/rules.md > BR2.13; functional-spec.md > WF5 / API surface | C7 requires `action: "admin"` for OrgHierarchy mutations and exports `authorize` with an `admin` action. BR2.13 and WF6 gate org assign/remove on `actor.role === pilot_admin` at the HTTP layer only; WF5 does not state whether org mutations call `authorize(..., admin)` or how the port maps `pilot_admin` to `admin`. | Document the single enforcement path: either org handlers call C7 `authorize(..., admin)` with explicit rules, or record a deliberate HTTP-only role check that still satisfies C7’s contract text and consumer expectations. | New |
| R-03 | Major | aidlc/spaces/default/intents/261215-productize-assistant/inception/contract-design/contract-summary.md > C1 GET /api/org/relationships; functional-spec.md > WF6 | C1 exposes list relationships for pilot admin; WF6 covers assign/remove only. S5 pilot admin assign UI typically needs listing existing links; behaviour is not traced in workflows or rules beyond implied POST/DELETE. | Add a workflow step (and rule reference if needed) for authenticated pilot admin `GET /api/org/relationships` including 401/403 and empty list. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/construction/u2-foundation/functional-design/functional-spec.md > API surface (C7 export) | C7 contract defines `action: read \| mutate \| admin` and `reason: unauthenticated \| forbidden`. The spec shows a shortened signature without `action` or `unauthenticated`, which may drift from the published port during code generation. | Align the behavioural C7 export block with contract-summary C7 (fields and reason enum) or cite contract-summary as normative for the port shape. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/construction/u2-foundation/functional-design/functional-spec.md > Hand-offs | Hand-offs to u1-app-shell, u3-tasks, and u7-ops are clear; US5.1 AC5.1.1 task/summary/reminder views are correctly deferred to U3/U4/U6 with C7 prerequisite. | No change required; keep C7 call order explicit in U3/U4/U6 designs. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| sensor-traceability | PASS (`findings_count: 0`) | All story-map ACs for u2-foundation are declared; BR targets resolve; one explained orphan (BR2.10). |
| sensor-upstream-coverage | could-not-run (script-error exit-1) | Manual check: entities/rules/spec reference C1/C7, components IdentityAuth/AccessControl/OrgHierarchy, and assigned US1.x/US5.x/US6.1/AC7.1.3 coherently aside from findings above. |
| linter / type-check | N/A (no TS/JS snippets in FD folder) | Expected for markdown-only functional design. |

### Summary

The security spine (entities, BR2.x rules, workflows WF1–WF7, traceability to US1.x/US5.x/US6.1 and AC7.1.3) is strong and matches inception components and hand-offs to u1/u3/u7, but lockout time-window semantics, C7 `admin` vs org API authorization, and the missing org-relationship list workflow leave enough implementer ambiguity to block a confident build without clarification.
