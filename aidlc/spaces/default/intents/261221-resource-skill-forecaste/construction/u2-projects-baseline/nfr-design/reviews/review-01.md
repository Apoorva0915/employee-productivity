## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-23T22:27:06Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/nfr-design/security-design.md > Authorization and NFR2.4 | NFR2.4 requires 404 with no project data for inactive or unknown projects for every persona, including System Admin. The Authorization section says `GET /api/forecaster/projects/{projectId}` succeeds after `authorizePage` and `authorizeProject` only. Shared contract C6 `authorizeProject` (as documented in u1 access security design and the shipped access module) skips project-activity checks for `SYSTEM_ADMIN` and returns 403—not 404—for other personas when activity is not active. A developer who implements only what the Authorization bullets describe cannot meet NFR2.4 or the functional-spec 404 rule for inactive projects. | Add an explicit request path: after session and ownership checks, evaluate activity (via the registered provider or an access API that enforces NFR2.4) and return 404 before any baseline payload for inactive or unknown projects, including System Admin; state whether this lives in project routes, in access changes delivered with this unit, or both. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u2-projects-baseline/nfr-design/security-design.md > Authorization | `GET /api/forecaster/technologies` without a `projectId` is not tied to a concrete access call (`authorizePage` or equivalent). Defense in depth says every route uses the access module, but the Authorization section only covers the named-project case. | State which access decision gates the catalog-only technologies request (for example `authorizePage` for a forecaster page that may call it, or a documented internal-only path) so implementers do not omit persona checks. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| aidlc engine sensor-traceability | PASS (`gaps`: [], `findings_count`: 0) | Every upstream NFR id in traceability.json is mapped with OK status. |
| aidlc engine sensor-required-sections | PASS (`findings_count`: 0) | Required section structure for the nfr-design artifact set passes. |
| aidlc engine sensor-upstream-coverage | PASS (`reason`: "no upstream", `findings_count`: 0) | Sensor reported no upstream binding for this invocation; manual review used the listed upstream consumes. |

### Summary

Security design traces all u2 security NFRs and matches contract C2 auth shapes, but the inactive-project 404 rule (NFR2.4) conflicts with the documented `authorizeProject`-only flow for single-project reads. Clarify where activity is enforced and how 404 is produced before the design is implementation-ready.
