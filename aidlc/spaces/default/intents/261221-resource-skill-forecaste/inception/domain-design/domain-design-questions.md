# Domain Design Questions

## Q1. [Architect] How should the forecaster be split into logical building blocks?

The forecaster is added inside the existing Employee Productivity Assistant. The existing app already separates pages, API routes, session and authorization, and domain modules.

A. Split the forecaster into Access, Projects, Forecast, Audit, Reporting, Skill Matcher, Advisor, and Forecaster UI. Existing productivity components stay as they are.
B. Put all forecaster logic in one Forecaster component.
C. Add forecaster logic to the existing task and summary components.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Split the forecaster into Access, Projects, Forecast, Audit, Reporting, Skill Matcher, Advisor, and Forecaster UI. Existing productivity components stay as they are.

## Q2. [Architect] Who owns a user's forecaster persona?

A. Access owns the optional forecaster persona stored beside the existing user. The existing user record keeps employee, manager, or pilot_admin. Every pilot_admin is System Admin.
B. Store the forecaster persona as a replacement for the existing role.
C. Give each forecaster component its own copy of the persona.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Access owns the optional forecaster persona stored beside the existing user. The existing user record keeps employee, manager, or pilot_admin. Every pilot_admin is System Admin.

## Q3. [Architect] How should forecast months and revisions be owned?

A. Forecast owns each project-month and its versions. A submitted version is never changed. Revising copies the latest submitted version into one new draft version. Reporting reads the latest submitted version.
B. Keep one forecast record per project-month and overwrite it on revise.
C. Let Reporting own the submitted versions and Forecast own only drafts.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Forecast owns each project-month and its versions. A submitted version is never changed. Revising copies the latest submitted version into one new draft version. Reporting reads the latest submitted version.

## Q4. [Architect] How should the audit log and the AI log be owned?

A. Audit owns an insert-only audit log. Forecast, Projects, and Access write their audit entries through Audit in the same transaction as the change. Advisor owns a separate insert-only AI log for advisor runs, edits, and decisions.
B. Store audit entries inside each component's own tables.
C. Put advisor runs in the same audit log as forecast changes.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Audit owns an insert-only audit log. Forecast, Projects, and Access write their audit entries through Audit in the same transaction as the change. Advisor owns a separate insert-only AI log for advisor runs, edits, and decisions.

## Q5. [Architect] How should the skill matcher and the advisor relate to reporting?

A. Skill Matcher is a deterministic component that reads submitted forecasts. Reporting and Advisor both use that matcher. Advisor calls Gemini only to draft a recommendation and does not change forecast rows.
B. Reporting and Advisor each compute their own matcher result.
C. The advisor also performs the matching.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Skill Matcher is a deterministic component that reads submitted forecasts. Reporting and Advisor both use that matcher. Advisor calls Gemini only to draft a recommendation and does not change forecast rows.

## Q6. [Design] How should the forecaster screens be organised?

A. Forecaster UI owns the forecaster screens and calls Access, Projects, Forecast, Reporting, Skill Matcher, and Advisor. The existing shell remains the shared frame and gains the forecaster navigation links.
B. Each domain component also owns its own screens.
C. Add all forecaster screens to the existing task screens.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Forecaster UI owns the forecaster screens and calls Access, Projects, Forecast, Reporting, Skill Matcher, and Advisor. The existing shell remains the shared frame and gains the forecaster navigation links.

## Q7. [Architect] How should the open Refined Mockups findings be settled?

The Refined Mockups review left interaction details open: advisor acceptance after an edit, closing an unsaved row dialog, reloading a conflicted draft, CSV contents, the After total, tracker View, persona saving, reassignment, reopening a revision, and the AI log.

A. Settle them as follows. After an edit, Accept is unavailable and only Accept with edits can accept the draft. Summary, recommendations, and training outline are all editable. A new draft run may start after a decision or while a draft is pending, and the earlier run stays in the AI log. An edited draft with an email address or a run of 10 digits is refused. Escape and Cancel on an unsaved row dialog warn before discarding. Reload latest draft keeps the unsaved note and open row form visible so they can be reapplied. CSV exports every on-screen report section with the filtered values on screen, and stays available when there is no submitted data. After includes only earlier submitted months inside the forecast window. Each tracker month status opens that month. A persona choice is saved with a separate Save persona action. The Reassign dialog is the confirmation, and it is unavailable when no other Project Manager exists. Reopening a month that already has a revision draft opens that draft. The AI log shows the recorded edit and can open the full prompt and output. The advisor limit remains 5 runs in 10 minutes. Used on this project limits technology choices to the project's baseline technologies. A new row has no default probability. Month-status chips show an icon beside the status text. Clear filters restores Monthly view, the first month, and All. The existing top header on productivity pages shows the signed-in user, forecaster persona, and forecast window. Every editable role tile offers Add row.
B. Leave those interaction details for implementation.
C. Redesign the forecaster screens.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Settle them as follows. After an edit, Accept is unavailable and only Accept with edits can accept the draft. Summary, recommendations, and training outline are all editable. A new draft run may start after a decision or while a draft is pending, and the earlier run stays in the AI log. An edited draft with an email address or a run of 10 digits is refused. Escape and Cancel on an unsaved row dialog warn before discarding. Reload latest draft keeps the unsaved note and open row form visible so they can be reapplied. CSV exports every on-screen report section with the filtered values on screen, and stays available when there is no submitted data. After includes only earlier submitted months inside the forecast window. Each tracker month status opens that month. A persona choice is saved with a separate Save persona action. The Reassign dialog is the confirmation, and it is unavailable when no other Project Manager exists. Reopening a month that already has a revision draft opens that draft. The AI log shows the recorded edit and can open the full prompt and output. The advisor limit remains 5 runs in 10 minutes. Used on this project limits technology choices to the project's baseline technologies. A new row has no default probability. Month-status chips show an icon beside the status text. Clear filters restores Monthly view, the first month, and All. The existing top header on productivity pages shows the signed-in user, forecaster persona, and forecast window. Every editable role tile offers Add row.

## Q8. [Architect] How should forecaster access checks be applied?

A. Access decides whether the signed-in user may view or change a project or a forecaster page. Every forecaster component asks Access before it reads or writes. The existing session remains the only sign-in.
B. Each screen hides controls, and the server trusts the screen.
C. Each forecaster component keeps its own access rules.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Access decides whether the signed-in user may view or change a project or a forecaster page. Every forecaster component asks Access before it reads or writes. The existing session remains the only sign-in.

## Consolidated Summary Confirmation

- Q1, component boundaries: A. Split the forecaster into Access, Projects, Forecast, Audit, Reporting, Skill Matcher, Advisor, and Forecaster UI. Existing productivity components stay as they are.
- Q2, persona ownership: A. Access owns the optional forecaster persona stored beside the existing user. The existing user record keeps employee, manager, or pilot_admin. Every pilot_admin is System Admin.
- Q3, forecast versions: A. Forecast owns each project-month and its versions. A submitted version is never changed. Revising copies the latest submitted version into one new draft version. Reporting reads the latest submitted version.
- Q4, audit and AI log: A. Audit owns an insert-only audit log. Forecast, Projects, and Access write their audit entries through Audit in the same transaction as the change. Advisor owns a separate insert-only AI log for advisor runs, edits, and decisions.
- Q5, matcher and advisor: A. Skill Matcher is a deterministic component that reads submitted forecasts. Reporting and Advisor both use that matcher. Advisor calls Gemini only to draft a recommendation and does not change forecast rows.
- Q6, forecaster screens: A. Forecaster UI owns the forecaster screens and calls Access, Projects, Forecast, Reporting, Skill Matcher, and Advisor. The existing shell remains the shared frame and gains the forecaster navigation links.
- Q7, open mockup findings: A. Settle them as follows. After an edit, Accept is unavailable and only Accept with edits can accept the draft. Summary, recommendations, and training outline are all editable. A new draft run may start after a decision or while a draft is pending, and the earlier run stays in the AI log. An edited draft with an email address or a run of 10 digits is refused. Escape and Cancel on an unsaved row dialog warn before discarding. Reload latest draft keeps the unsaved note and open row form visible so they can be reapplied. CSV exports every on-screen report section with the filtered values on screen, and stays available when there is no submitted data. After includes only earlier submitted months inside the forecast window. Each tracker month status opens that month. A persona choice is saved with a separate Save persona action. The Reassign dialog is the confirmation, and it is unavailable when no other Project Manager exists. Reopening a month that already has a revision draft opens that draft. The AI log shows the recorded edit and can open the full prompt and output. The advisor limit remains 5 runs in 10 minutes. Used on this project limits technology choices to the project's baseline technologies. A new row has no default probability. Month-status chips show an icon beside the status text. Clear filters restores Monthly view, the first month, and All. The existing top header on productivity pages shows the signed-in user, forecaster persona, and forecast window. Every editable role tile offers Add row.
- Q8, access checks: A. Access decides whether the signed-in user may view or change a project or a forecaster page. Every forecaster component asks Access before it reads or writes. The existing session remains the only sign-in.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
