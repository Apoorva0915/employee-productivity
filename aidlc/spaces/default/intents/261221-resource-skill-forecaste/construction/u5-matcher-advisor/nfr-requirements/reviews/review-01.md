## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-24T06:30:28Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-requirements/security-requirements.md > NFR2.2 | NFR2.2 states only that decisions are made on the server and does not bind matcher or advisor routes to the shared access contract. Inception `contract-summary.md` (C6) and u1-access-personas NFR2.2 require later units to call `authorizePage(userId, "advisor")` (and related access helpers) before returning matcher or advisor data. This document never names that call, the `advisor` page id, or a failed authorization status, so an implementation can enforce persona checks ad hoc or only in the UI and still appear to satisfy the table. | Extend NFR2.2 (and threat rows as needed) to require every matcher and advisor handler to invoke C6 `authorizePage(userId, "advisor")` before reads or writes, map 401/403 per shared conventions, and state that no matcher or advisor payload is returned when authorization fails. | New |
| R-02 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-requirements/security-requirements.md > NFR2.7; functional-design/functional-spec.md > Review an advisor draft step 3–4 | NFR2.7 applies the personal-data refusal only to an edited draft. Functional spec allows Accept on an unedited pending draft with no server-side scan for email or a 10-digit phone pattern. Requirements FR3.12 and u1 NFR2.10 treat the editable advisor draft as protected text; model-generated summary, recommendations, or training outline could still contain personal data and be accepted and stored in the AI log. Security requirements do not close that path. | Add an NFR2.x requirement that every draft shown for review and every Accept or Accept with edits decision is scanned with the same personal-data rule as forecast free text before storage; refuse with 400 and store nothing when the pattern matches, including unedited model output. | New |
| R-03 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-requirements/security-requirements.md > NFR2.6; contract-summary.md > C12 | NFR2.6 describes prompt content policy but does not define outbound data protection for the Gemini call. Contract C12 sends a constructed prompt outside the application trust boundary. There is no requirement to validate prompt contents immediately before transmission, to fail closed when disallowed patterns appear in aggregated skills, or to document which organizational fields may leave the system. | Add explicit data-protection requirements for C12: pre-send validation aligned with NFR2.6, refusal to call Gemini when validation fails, and a short statement of permitted prompt fields and prohibited personal identifiers. Tie them to a threat row for third-party disclosure. | New |
| R-04 | Major | aidlc/spaces/default/intents/261221-resource-skill-forecaste/construction/u5-matcher-advisor/nfr-requirements/security-requirements.md > Threat considerations | The threat table has no row for abusive or excessive advisor run creation. Functional design BR7.6 and reliability NFR6.2 cap runs at 5 per 10 minutes as a security-relevant control (cost, Gemini load, denial of service for other users). This security artifact neither lists that threat nor maps it to an NFR2.x requirement, so security test and design traceability for rate limiting is missing here. | Add a threat row for advisor run abuse and an NFR2.x requirement that enforces the 5 runs in 10 minutes limit server-side before any Gemini call, with 429 and no draft, consistent with C5 and BR7.6. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| required-sections | PASS | Required headings for this stage output are present; structural completeness does not fix authorization or data-exfiltration gaps. |
| upstream-coverage | PASS | Upstream citations in the header are listed; coverage does not prove C6 or C12 controls are specified. |
| linter | SKIP (exit 1) | Output path is Markdown only; sensor filter excludes `.md` files. No TypeScript snippet to lint. |
| type-check | SKIP (exit 1) | Output path is Markdown only; sensor filter excludes `.md` files. No code to type-check. |
| traceability | PASS | `traceability.json` maps inception NFR2 to NFR2.1–NFR2.8 with status OK; mapping does not verify each sub-requirement is implementable without guessing. |

### Summary

Security requirements repeat persona outcomes but omit the mandated C6 authorization integration, leave unedited AI drafts outside personal-data enforcement, and do not treat Gemini outbound data or advisor rate limiting as explicit security controls. One Critical and three Major findings block implementation-ready security design for this unit.
