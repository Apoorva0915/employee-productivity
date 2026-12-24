## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-24T00:55:44Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u3-monthly-forecast/nfr-design/traceability.json > coverage array | NFR5.5, NFR5.6, NFR7.1, and NFR9.1 are defined in consumed upstream artifacts (`observability-requirements.md`, `tech-stack-decisions.md`) and cited in `observability-design.md`, `scalability-design.md`, and `logical-components.md`, but they are absent from `upstream_ids` and `coverage`. Automated traceability for this stage only scans four requirement files, so the gap is invisible to the sensor yet leaves no declared design target for observability and stack NFRs at gate. | Add `upstream_ids` and `OK` coverage rows for NFR5.5, NFR5.6, NFR7.1, and NFR9.1 pointing at the owning design files (or `N/A` with a written hand-off if truly settled elsewhere). | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u3-monthly-forecast/nfr-design/performance-design.md > Reads / Budgets | NFR1.3 requires the month-status in-process read for about 50 projects and three window months to stay under one second. The design states the budget and that single-month HTTP reads avoid scanning every project, but does not describe how the bulk month-status provider will load versions (single batched query vs per-project loops), expected row counts, or indexing assumptions. A developer cannot size or implement the provider without guessing. | Add a short data-access pattern for `listMonthStatuses`: query shape, batching, and any required indexes or limits so NFR1.3 is implementable at the stated volume. | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u3-monthly-forecast/nfr-design/logical-components.md > Month-status provider failure domain | The table says that if the month-status provider is absent, Projects shows Not started. That maps a forecast outage or registration bug to incorrect business status instead of error or degraded signaling, contradicting month-status as the source of truth in the functional spec and contract C11. | Replace the failure-domain note with behaviour that matches product rules: mandatory registration at application start, and on read failure propagate error or a defined degraded state rather than defaulting every month to Not started. | Resolved (reviewer) |
| R-04 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u3-monthly-forecast/nfr-design/security-design.md > document scope | The stage expects encryption design and security headers alongside auth and validation. This file covers session use, authorization, input validation, and secrets exclusion, but does not state how data is protected in transit or at rest, nor whether forecast routes inherit the existing `epa_session` cookie policy (httpOnly, sameSite, secure) and TLS termination from the host application. | Add a concise subsection on inherited transport and storage protection (HTTPS, database encryption posture, session cookie flags) and any forecast-specific headers or same-origin write assumptions, or mark each item `N/A` with an explicit upstream owner. | Unresolved |
| R-05 | Minor | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u3-monthly-forecast/nfr-design/performance-design.md > Budgets | Negative-headcount validation must read baseline, earlier submitted months in the window, and the current draft within the one-second write budget (NFR1.2), but no design states isolation level, locking, or how concurrent submits on the same role and technology are ordered. | Document the transactional read set and concurrency expectation for headcount checks so parallel editors do not rely on implicit database behaviour. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u3-monthly-forecast/nfr-design/observability-design.md > Logging | Logging covers failures and refused writes (NFR5.5) but does not tie log fields to `projectId`, `month`, or `actorUserId` for correlating a rolled-back audit entry with a 503 write failure. | Specify minimum structured fields for forecast write and read errors so operators can trace a single user action through authorization, DB, and audit rollback. | Resolved (reviewer) |
| R-07 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u3-monthly-forecast/nfr-design/reliability-design.md > Idempotent submit and seed | NFR5.3 and BR3.8 forbid a second submitted version, but the design only describes sequential resubmit of the same draft. It does not state how two authorized editors (owning Project Manager and System Admin) submitting the same draft concurrently are serialized. Default isolation plus revision checks on row saves do not by themselves prevent two `POST .../submit` calls from creating two Final versions under a race. | Add submit-path concurrency design: for example one transaction that locks the project-month row, checks for an existing Final, and returns the existing submitted month when a peer submit wins, or document the required uniqueness constraint and error mapping. | New |
| R-08 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u3-monthly-forecast/nfr-design/reliability-design.md > Database failure | NFR5.2 defines 503 semantics for HTTP forecast routes. `logical-components.md` promises month-status provider failures as errors to in-process callers (C11), but reliability design does not say provider database failures reject the promise, log under NFR5.5, or how u2 consumers should surface Unavailable versus partial data. | Extend reliability and observability design for `listMonthStatuses`: on store failure, reject with a typed or documented error, log with the same correlation fields, and state the consumer-visible outcome aligned with contract 503 expectations on Projects and Project baseline reads. | New |

> R-01 Reviewer note: `traceability.json` now lists NFR5.5, NFR5.6, NFR7.1, and NFR9.1 in `upstream_ids` with OK coverage rows pointing at the owning design files.

> R-02 Reviewer note: `performance-design.md` adds a `Month-status read` section with batched `listMonthStatuses`, volume bounds, no per-project query loop, and project-plus-month indexing assumptions.

> R-03 Reviewer note: `logical-components.md` requires registration at application start and states a failed status read is an error for the caller, not Not started.

> R-04 Reviewer note: `Transport and storage` covers inherited `epa_session` flags, same-origin writes, and delegated TLS or database encryption, but the stage still expects an explicit security-headers or CSRF or XSS posture for state-changing JSON routes. Neither inherited host headers nor an `N/A` row with an upstream owner is documented.

> R-05 Reviewer note: `Headcount checks` documents the transactional read set, default isolation, and revision-token ordering for concurrent draft editors.

> R-06 Reviewer note: `observability-design.md` specifies `projectId`, `month`, `actorUserId`, action, and outcome on forecast read or write errors.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| aidlc engine sensor fire traceability (`traceability.json`) | PASS (`findings_count`: 0) | All declared upstream NFR IDs are covered; no gaps, orphans, or invalid targets. |
| aidlc engine sensor fire required-sections (`nfr-design/`) | PASS (`findings_count`: 0) | Stage output shape passes the required-sections sensor for this unit directory. |
| aidlc engine sensor fire upstream-coverage (`security-design.md`) | PASS | Provenance and upstream binding for the review artifact pass when fired on the file path. |
| aidlc engine sensor fire upstream-coverage (`nfr-design/` directory) | could-not-run (`script-error`: exit-1) | Directory-scoped fire failed; per-file upstream-coverage on `security-design.md` passed. |
| linter | N/A | No `*.{ts,js}` snippets under the unit `nfr-design` output; sensor requires a matching file path. |
| type-check | N/A | No `*.{ts,tsx}` snippets under the unit `nfr-design` output; sensor requires a matching file path. |

### Summary

Iteration 1 gaps on traceability, bulk month-status access, failure-domain wording, headcount concurrency, and structured logging are addressed, and transport inherits the host session cookie story. The package is still not implementation-ready: security design omits an explicit headers or CSRF posture, submit concurrency can violate NFR5.3, and in-process month-status failures are not aligned with HTTP 503 and logging expectations at the C11 boundary.
