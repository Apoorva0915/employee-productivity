## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-24T06:54:27Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-design/security-design.md > Outbound Gemini call | Upstream NFR2.10 requires the assembled prompt to be checked against NFR2.6 (only aggregated counts, roles, technologies, and skills; no person names, emails, or other personal identifiers) immediately before C12. The design instead mandates only the forecast free-text email and 10-digit scan on the prompt string. A prompt that still contains person names or other disallowed identifiers, but no email or 10-digit pattern, would pass this design and reach Gemini, contradicting NFR2.6 and NFR2.10. | Specify pre-send validation that enforces the NFR2.6 allow-list and prohibited fields (including person names), not solely the personal-data regex; define fail-closed behaviour when validation fails; align the threat row for third-party disclosure with that control. | New |
| R-02 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-design/security-design.md > Authorization; contract-summary.md > C9 | Security controls for NFR2.2 and NFR2.4 are bound only to the three listed HTTP routes. C9 `matchSubmittedForecasts` is registered for in-process use by the org report and accepts a `SubmittedForecast[]` with no `userId` or authorization parameter (`contract-summary.md` C9). This design does not state how matcher data scoping and page authorization are preserved when callers bypass the HTTP surface, so an internal caller could invoke C9 on unscoped C8 output without the active-project filter or `authorizePage` path documented here. | Document the single authorized matcher orchestration (session, `authorizePage(userId, "advisor")`, active-project filter, latest-submitted reads) versus the pure C9 function; require callers to use the orchestrated entry or document why C9 cannot leak org-wide forecast content across personas. | New |
| R-03 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-design/security-design.md > Rate limit | NFR2.11 and functional rules cap runs per user in a rolling 10-minute window, but the design only states a server-side limit before Gemini without naming the rate-limit key (`userId`), storage (database versus ephemeral memory), or concurrency behaviour. Two concurrent POST requests could both pass a check and exceed five runs or five Gemini calls. | Add rate-limit design: per-`userId` rolling window, durable or explicitly chosen store, atomic increment or transactional check-before-call so the sixth run cannot start a Gemini call under concurrency, with 429 and no draft as today. | New |
| R-04 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-design/security-design.md > Threat → control map | The row for a handler returning matcher or advisor data without the shared page check lists the control as the requirement id "NFR2.2" rather than a concrete design mechanism (for example mandatory route wrapper, shared guard helper, or fail-closed default). A developer cannot implement a control from a requirement reference alone. | Replace that control cell with an implementable pattern (shared server guard that always calls `authorizePage` before reads or writes, lint or test expectation, or explicit prohibition of returning payloads without a successful C6 decision). | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| required-sections | PASS | No template heading set configured; sensor passed for this markdown output. |
| upstream-coverage | PASS | Upstream references cited in `security-design.md` are present per sensor; manual review still found NFR2.10 design text inconsistent with requirement wording. |
| linter | SKIP | Output path is markdown; sensor filter is `**/*.{ts,js}` only — not applicable to this artifact. |
| type-check | SKIP | Output path is markdown; sensor filter is `**/*.{ts,tsx}` only — not applicable to this artifact. |
| traceability | PASS | All upstream NFR ids marked OK in `traceability.json`; NFR2.10 target text does not match the NFR2.6 check mandated in `security-requirements.md`. |

### Summary

Pre-Gemini prompt validation is specified as a personal-data regex, not the NFR2.6 allow-list required by NFR2.10, and several controls (in-process C9, per-user rate limiting, threat-map guard) are too thin for implementation without guessing.
