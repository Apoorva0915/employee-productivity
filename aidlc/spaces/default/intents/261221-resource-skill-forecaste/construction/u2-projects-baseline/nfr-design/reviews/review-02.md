## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-23T22:31:47Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/nfr-design/security-design.md > Authorization and NFR2.4 | NFR2.4 requires 404 with no project data for inactive or unknown projects for every persona, including System Admin. The Authorization section says `GET /api/forecaster/projects/{projectId}` succeeds after `authorizePage` and `authorizeProject` only. Shared contract C6 `authorizeProject` (as documented in u1 access security design and the shipped access module) skips project-activity checks for `SYSTEM_ADMIN` and returns 403—not 404—for other personas when activity is not active. A developer who implements only what the Authorization bullets describe cannot meet NFR2.4 or the functional-spec 404 rule for inactive projects. | Add an explicit request path: after session and ownership checks, evaluate activity (via the registered provider or an access API that enforces NFR2.4) and return 404 before any baseline payload for inactive or unknown projects, including System Admin; state whether this lives in project routes, in access changes delivered with this unit, or both. | Resolved (reviewer) |
| R-02 | Minor | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/nfr-design/security-design.md > Authorization | `GET /api/forecaster/technologies` without a `projectId` is not tied to a concrete access call (`authorizePage` or equivalent). Defense in depth says every route uses the access module, but the Authorization section only covers the named-project case. | State which access decision gates the catalog-only technologies request (for example `authorizePage` for a forecaster page that may call it, or a documented internal-only path) so implementers do not omit persona checks. | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/nfr-design/security-design.md > Authorization, `GET /api/forecaster/technologies` with project identifier | The single-project read path documents an activity-provider check that returns 404 before `authorizeProject`, but the named-project technologies path only states that the route calls `authorizeProject` and that inactive or unknown projects return 404. Contract C6 `authorizeProject` (and the current access module) returns 403 for non–System Admin personas when activity is not active and does not enforce 404; System Admin skips activity entirely. An implementer who mirrors only the technologies bullet cannot deliver the documented 404 for inactive or unknown projects on that route. | Mirror the project-detail pattern: after session or page checks, evaluate activity via the registered provider (or an equivalent access-level check) and return 404 with no technology payload for inactive or unknown projects for every persona, then call `authorizeProject`; state that this lives in the technologies route the same way as for `GET /api/forecaster/projects/{projectId}`. | New |

> R-01 Reviewer note: `GET /api/forecaster/projects/{projectId}` now documents `authorizePage`, then the registered activity provider with route-level 404 (including System Admin) before baseline reads, then `authorizeProject` for ownership; explicitly decoupled from `authorizeProject` returning 404, matching NFR2.4, functional-spec, and shipped `access.ts` (`SYSTEM_ADMIN` skips activity in `authorizeProject`).

> R-02 Reviewer note: Catalog-only `GET /api/forecaster/technologies` is gated by `authorizePage(userId, "projects")` with 403 for callers without a forecaster persona.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| traceability.json (manual read) | PASS — all listed NFR IDs marked OK with security-design targets | Confirms security NFRs are claimed covered; the technologies-route authorization gap is a design-path inconsistency inside the covered NFR2.4/NFR2.5 text, not a missing traceability row. |

### Summary

Iteration 2 resolves the Critical inactive-project gap for the project-detail route and ties catalog-only technologies to `authorizePage`. Document the same pre-`authorizeProject` activity check for technologies requests that name a project so 404 behavior is implementable without relying on `authorizeProject` alone; with one Major item, the security design is otherwise coherent enough to proceed.
