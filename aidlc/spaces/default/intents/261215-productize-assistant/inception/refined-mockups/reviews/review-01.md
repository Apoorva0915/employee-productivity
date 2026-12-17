## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-15T14:05:56Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | aidlc/spaces/default/intents/261215-productize-assistant/inception/refined-mockups/mockups.md > S3 — Tasks as Manager | S3 states “read/edit per policy” while US5.1 and FR4.1 require managers to **view** reportee work; no story or requirement authorizes managers to edit, complete, or delete a reportee’s tasks in the UI. | State explicitly that reportee task rows are **view-only** for managers (hide or disable Edit, Done, Del), or trace a new requirement and story if manager mutation is in scope; remove “edit per policy” until then. | New |
| R-02 | Major | aidlc/spaces/default/intents/261215-productize-assistant/inception/refined-mockups/mockups.md > S1 — Login / Register / SSO | The inventory names `/register` and US1.1 ACs (password ≥8, duplicate email, generic failure), but the ASCII layout only depicts sign-in fields and “Create account” link—no register layout, labels, or error placements. | Add a register ASCII (or a shared auth template with field-level error zones) so QA can verify AC1.1.1–AC1.1.3 without guessing. | New |
| R-03 | Major | aidlc/spaces/default/intents/261215-productize-assistant/inception/refined-mockups/mockups.md > S2 vs interaction-spec.md > Global chrome | S2 shows `[ Viewing: Me v ]` on the employee tasks screen; interaction-spec limits the reportee picker to **managers** only. Non-managers (US5.2.2) should not get a faux picker. | Align mockups and interaction-spec: hide the picker for non-managers, or document why every user sees “Me” only in a disabled control. | New |
| R-04 | Major | aidlc/spaces/default/intents/261215-productize-assistant/inception/refined-mockups/mockups.md > S4 — Daily / Weekly summaries | Summaries are minimal ASCII with no global chrome, loading state, or manager scope (picker + “Viewing {name}” banner), though US5.1.1 and interaction-spec require the same scoped experience as tasks. | Extend S4 (or add S4a/S4b) with header nav, reportee picker when manager, scope banner, loading skeleton, and the zero-activity layout tied to AC4.1.1–AC4.1.3. | New |
| R-05 | Major | aidlc/spaces/default/intents/261215-productize-assistant/inception/refined-mockups/mockups.md > S2 reminder banner | AC3.1.1 requires a reminder “for those items” when pending/overdue exist; mockups only note a generic banner with no copy structure (counts, titles, link behavior) or example content. | Specify what the banner shows (e.g. count + list of titles, dismissibility, link to filtered list) so acceptance is testable. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/inception/refined-mockups/mockups.md > Story → screen map | US3.1 (in-app reminders) is not listed in the map though S2 covers it; US5.1 summary path is implicit via S4 only. | Update the story → screen table so every Must story with UI touches maps to a screen section (including US3.1 and manager-scoped summaries). | New |
| R-07 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/inception/refined-mockups/design-system-mapping.md | Interaction-spec references success **toast** on admin assign; mapping table has no toast/snackbar primitive. | Add a `Toast` or live-region pattern row so implementation matches admin success feedback. | New |
| R-08 | Minor | aidlc/spaces/default/intents/261215-productize-assistant/inception/refined-mockups/mockups.md > Visual direction tokens | Status colors are “amber / red / green (AA contrast on white)” without concrete values, while other tokens are hex-fixed. | Pin example hex values for warn/danger/ok (or reference a contrast-checked palette) so design and a11y review share one source. | New |

### Summary

Decisions in the questions file are reflected (light theme, inline edit, header picker, WCAG AA), and core flows are sketched with useful interaction and component mapping. Engineering would still guess on manager permissions on reportee tasks, register-specific UI, picker visibility for non-managers, and summary/manager chrome—fix those before treating mockups as implementation-ready.
