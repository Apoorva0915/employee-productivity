## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-16T13:35:25Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261215-productize-assistant/construction/u4-reminders/functional-design/rules.md > BR4.1 logic | BR4.1 requires **401 with empty body (no items)** on missing session, while inception **C3** normatively returns **RFC 7807** `application/problem+json` for 401 and 403. WF1 step 5 already says 403 problem; 401 is split across artifacts. | Align BR4.1 (and WF1 step 2 if needed) with C3: 401 problem+json, consistent with contract ownership rule 3 and u2 HTTP mapping for C7. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/construction/u4-reminders/functional-design/traceability.json > reverse | `aidlc engine sensor-traceability` reports orphan **BR3.2** because BR4.4 cites u3’s overdue rule by ID without a `reverse` row explaining the cross-unit reference. | Add a `reverse` entry for BR3.2 with status `N/A` and target naming u3-tasks / external rule, or rephrase BR4.4 to cite C8/`listPendingOverdue` only. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/construction/u4-reminders/functional-design/rules.md > BR4.4; contract-summary C8 exports | Design prose uses informal **listPending** helpers; C8 publishes **`listTasksForUser`** and **`listPendingOverdue`**. Brownfield already calls repository helpers directly (C8 bypass). | In rules/spec, name the C8 exports explicitly so code-generation does not reintroduce Prisma Task access. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/construction/u4-reminders/functional-design/functional-spec.md > WF2 | **C9** contract includes **idempotency best-effort by job day UTC**; U4 workflows/rules do not state whether duplicate same-day job invocations may double-send or how ReminderRun dedupes. | Add one policy rule or WF2 step stating expected idempotency behaviour for `runDailyDigest` so U5 and U4 agree on retries. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/construction/u4-reminders/functional-design/functional-spec.md > WF3 | WF3 offers **remove or hard-gate** legacy `POST /api/reminders/digest`; brownfield today allows any authenticated session to blast all users (violates AC3.2.3). Preferred path (C9-only) is stated but not singled out as the release decision. | Pick one normative outcome for productization (recommended: delete route or return 403 for session callers) and record it in BR4.7 applies_to so implementation is unambiguous. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| aidlc engine sensor-traceability (functional-design, u4-reminders) | FAIL: `pass:false`, gaps none, orphans `["BR3.2"]`, findings_count 1 | Coverage for declared ACs is complete; mechanical orphan is from BR4.4 cross-unit cite—address via reverse table or wording (see Minor finding). |
| Brownfield spot-check (`src/app/api/reminders/*`, `src/lib/reminders/service.ts`) | POC gaps confirmed | Open `userId` query on in-app route, no C7, open digest POST, mock email fallback, response field `id` not C3 `taskId`—all explicitly targeted by this design; not counted as design defects. |

### Summary

U4 functional design clearly owns **ReminderRun**, the **C3** projection with **subjectUserId** after **C7**, task data via **C8** (no Task ownership), and **C9** `runDailyDigest` for U5, with strong policy on **skip zero-pending**, **real email**, and **closing the employee blast digest HTTP** (AC3.2.3). The main gap before implementation is harmonizing **401 error shape with C3**; remaining items are traceability hygiene, C8/C9 naming and idempotency clarity, and nailing the legacy digest route decision.
