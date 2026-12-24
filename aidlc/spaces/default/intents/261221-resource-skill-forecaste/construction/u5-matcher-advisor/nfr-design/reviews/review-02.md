## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-24T07:00:53Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-design/security-design.md > Outbound Gemini call | Upstream NFR2.10 requires the assembled prompt to be checked against NFR2.6 (only aggregated counts, roles, technologies, and skills; no person names, emails, or other personal identifiers) immediately before C12. The design instead mandates only the forecast free-text email and 10-digit scan on the prompt string. A prompt that still contains person names or other disallowed identifiers, but no email or 10-digit pattern, would pass this design and reach Gemini, contradicting NFR2.6 and NFR2.10. | Specify pre-send validation that enforces the NFR2.6 allow-list and prohibited fields (including person names), not solely the personal-data regex; define fail-closed behaviour when validation fails; align the threat row for third-party disclosure with that control. | Unresolved |
| R-02 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-design/security-design.md > Authorization; contract-summary.md > C9 | Security controls for NFR2.2 and NFR2.4 are bound only to the three listed HTTP routes. C9 `matchSubmittedForecasts` is registered for in-process use by the org report and accepts a `SubmittedForecast[]` with no `userId` or authorization parameter (`contract-summary.md` C9). This design does not state how matcher data scoping and page authorization are preserved when callers bypass the HTTP surface, so an internal caller could invoke C9 on unscoped C8 output without the active-project filter or `authorizePage` path documented here. | Document the single authorized matcher orchestration (session, `authorizePage(userId, "advisor")`, active-project filter, latest-submitted reads) versus the pure C9 function; require callers to use the orchestrated entry or document why C9 cannot leak org-wide forecast content across personas. | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-design/security-design.md > Rate limit | NFR2.11 and functional rules cap runs per user in a rolling 10-minute window, but the design only states a server-side limit before Gemini without naming the rate-limit key (`userId`), storage (database versus ephemeral memory), or concurrency behaviour. Two concurrent POST requests could both pass a check and exceed five runs or five Gemini calls. | Add rate-limit design: per-`userId` rolling window, durable or explicitly chosen store, atomic increment or transactional check-before-call so the sixth run cannot start a Gemini call under concurrency, with 429 and no draft as today. | Resolved (reviewer) |
| R-04 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-design/security-design.md > Threat → control map | The row for a handler returning matcher or advisor data without the shared page check lists the control as the requirement id "NFR2.2" rather than a concrete design mechanism (for example mandatory route wrapper, shared guard helper, or fail-closed default). A developer cannot implement a control from a requirement reference alone. | Replace that control cell with an implementable pattern (shared server guard that always calls `authorizePage` before reads or writes, lint or test expectation, or explicit prohibition of returning payloads without a successful C6 decision). | Resolved (reviewer) |
| R-05 | Critical | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-design/security-design.md > Outbound Gemini call | NFR2.10 requires validating the assembled prompt against NFR2.6 before C12. The design states the prompt is validated against an allow-list plus the email and 10-digit scan, but never specifies the validation procedure: it does not say whether validation is structural only, how person names are detected in free-text skill aggregates copied from submitted rows, or how other personal identifiers beyond email and 10-digit patterns are refused. A prompt whose only violation is a person name embedded in an otherwise allowed skills string would still pass the documented regex and could reach Gemini. | Document an implementable pre-send check: for example enumerate permitted prompt segments and string sources, require scanning every string that will be serialized into the outbound prompt for the forecast personal-data rule and for disallowed person-name patterns (or state the shared detector used elsewhere and how it is applied to the full serialized prompt), and keep fail-closed behaviour without a Gemini call or draft. | New |
| R-06 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-design/security-design.md > Authorization; Matcher entry points | NFR2.4 active-project and latest-submitted scoping is written for the matcher read path and for org-report use of C9, but not for `POST /api/forecaster/advisor/runs`. Performance design says an advisor run builds the prompt from the current matcher result, yet security design does not require that POST uses the same orchestrated reads and filter as the authorized GET matcher before prompt construction. An implementation could call C9 on an unfiltered C8 result after `authorizePage` and include inactive-project submitted rows in the outbound prompt while still appearing compliant with the HTTP route list. | Bind NFR2.4 explicitly to the advisor run route: same session and `authorizePage`, same active-project id set and latest-submitted read and filter as the matcher GET orchestration, then matcher in process and prompt build; state that advisor must not call C9 on unscoped submitted arrays. | New |

> R-01 Reviewer note: Outbound Gemini now mentions allow-list validation and regex, but the design still does not define how the full assembled prompt string is checked for person names or other prohibited identifiers inside allowed skill text (see new finding below).

> R-02 Reviewer note: Matcher entry points section separates the authorized HTTP orchestration from pure C9 and documents org-report caller expectations.

> R-03 Reviewer note: Rate limit names per-`userId` PostgreSQL counting and a single transaction before Gemini.

> R-04 Reviewer note: Threat row lists an implementable shared server guard instead of a bare requirement id.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| required-sections | PASS | Section structure present for nfr-design security artifact. |
| upstream-coverage | PASS | Sensor reports upstream NFR ids covered; does not prove pre-send person-name enforcement is implementable from prose alone. |
| linter | SKIP (exit 1) | Output path is markdown; sensor filter is `**/*.{ts,js}` only. |
| type-check | SKIP (exit 1) | Output path is markdown; sensor filter is `**/*.{ts,tsx}` only. |
| traceability | PASS | `traceability.json` rows present; NFR2.10 target text does not substitute for a defined allow-list validation algorithm. |

### Summary

Iteration 2 closes the C9 orchestration, rate-limit concurrency, and threat-map guard gaps, but pre-Gemini prompt validation remains unspecified for person names and similar content inside allowed fields, and the advisor POST path does not inherit the documented NFR2.4 scoping chain.
