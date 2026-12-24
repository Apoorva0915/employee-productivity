# Requirements Analysis Questions

## Sources

- [desc] Initial description: "build using aidlc: integrate the resource and skill forecaster into this project. Project Managers forecast monthly headcount changes per technology and role. Management sees an org-wide report. Admins manage users and the audit log. Features: login and persona menus, projects and baseline headcount, forecast month rows notes submit and revise, submission tracker, org report and CSV, AI advisor and skill matcher, users persona management, audit log."
- [scope] Workflow-selected scope: `feature`.
- [forecaster] Behavior of the Project Forecaster folder, which earlier stages chose to match.

Earlier stages already settled that the forecaster is built inside the existing Employee Productivity Assistant, uses the existing login, keeps existing productivity features, uses Gemini for the advisor, and views projects and baselines that are provided in advance. These questions cover the remaining gaps.

## Q1. [Product] How does a forecaster persona sit on an existing user?

Earlier you decided that existing users keep their employee, manager, and pilot_admin roles, that Project Manager and Management are added alongside those roles, and that pilot_admin acts as the forecaster System Admin. It is still open whether one person can hold both an existing role and a forecaster persona.

A. Keep each user's existing employee, manager, or pilot_admin role. Store an optional Project Manager or Management persona beside it. A user with no forecaster persona keeps only the existing productivity features. Every pilot_admin is the forecaster System Admin.
B. Assigning Project Manager or Management replaces the user's existing employee or manager role.
C. Every existing employee and manager automatically receives a forecaster persona.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Keep each user's existing employee, manager, or pilot_admin role. Store an optional Project Manager or Management persona beside it. A user with no forecaster persona keeps only the existing productivity features. Every pilot_admin is the forecaster System Admin.

## Q2. [Product] How is project ownership reassigned?

The Project Forecaster folder blocks a persona change for a Project Manager who still owns projects, and it leaves reassignment for a later version. The approved handoff asked this stage to define how ownership is reassigned.

A. The System Admin can reassign a project's owner to another Project Manager from Users & roles. The reassignment is written to the audit log. A Project Manager who still owns projects still cannot change persona.
B. Ownership is reassigned outside the application, and Users & roles only explains that the projects must be reassigned first.
C. A Project Manager who owns projects can change persona without reassignment.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. The System Admin can reassign a project's owner to another Project Manager from Users & roles. The reassignment is written to the audit log. A Project Manager who still owns projects still cannot change persona.

## Q3. [Product] Which projects and forecast months should be available at the start?

Projects and baselines are provided in advance. The Project Forecaster demo uses Project Phoenix and a window of November 2026, December 2026, and January 2027, which was the next three months when that demo was written. Today is 23 December 2026, so November 2026 is already past.

A. Seed the Project Phoenix demo projects, baselines, and forecasts in advance. The forecast window is the next three calendar months from today in Asia/Kolkata, and the demo forecasts are placed in that window so one month is submitted and the other two are not started.
B. Seed the Project Phoenix demo and keep the forecast window fixed at November 2026, December 2026, and January 2027.
C. Start with no projects. Projects are loaded later outside the application.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Seed the Project Phoenix demo projects, baselines, and forecasts in advance. The forecast window is the next three calendar months from today in Asia/Kolkata, and the demo forecasts are placed in that window so one month is submitted and the other two are not started.

## Q4. [Product] Can a forecast release more people than a project has?

The Project Forecaster folder accepts a negative change, but it does not say what happens when a release would take headcount below zero.

A. Reject a release that would make the projected headcount for that role and technology negative, and say which row caused it.
B. Allow a negative projected headcount and show the negative number.
C. Not yet defined.
D. Not applicable.
E. Allow it only for the System Admin.
X. Other (please specify)

[Answer]: A. Reject a release that would make the projected headcount for that role and technology negative, and say which row caused it.

## Q5. [Product] Which free text must reject personal data?

The approved rule is that forecast notes and other free text must not contain personal data. The rough mockups showed that warning only on the month note. The Project Forecaster folder rejects email addresses and phone-number patterns in skills and notes, and does not try to detect names.

A. Reject email addresses and phone-number patterns in the month note, the skills field, and the editable advisor draft, and show the personal-data hint on each of those fields.
B. Reject those patterns only in the month note.
C. Show a warning only, and still save the text.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Reject email addresses and phone-number patterns in the month note, the skills field, and the editable advisor draft, and show the personal-data hint on each of those fields.

## Q6. [Product] What happens when the advisor cannot produce a draft?

The advisor uses the Gemini integration already configured in this project. The Project Forecaster folder keeps the skill matcher usable when the AI service is unavailable.

A. Show that the advisor draft is unavailable and offer another try. The skill matcher stays usable, and no forecast data changes.
B. If Gemini fails, try AWS Bedrock before reporting that the draft is unavailable.
C. Hide both the advisor and the skill matcher when Gemini fails.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Show that the advisor draft is unavailable and offer another try. The skill matcher stays usable, and no forecast data changes.

## Q7. [Quality] What response-time target should the org report meet?

The Project Forecaster folder sets a timed target for the org report at demo scale. No earlier answer in this work sets a response-time target.

A. The org report returns in under 2 seconds for 95 percent of requests when about 50 projects each have 3 months and about 10 forecast rows per month.
B. Set no response-time target for the org report.
C. The org report returns in under 5 seconds for 95 percent of requests at that same scale.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. The org report returns in under 2 seconds for 95 percent of requests when about 50 projects each have 3 months and about 10 forecast rows per month.

## Q8. [Development] What happens when two people edit the same draft month?

A Project Manager and a System Admin can both edit a draft. The Project Forecaster folder refuses a save based on an older copy of that draft.

A. Refuse the later save when the draft changed after that person loaded it, tell them the draft changed, and keep the saved draft.
B. The later save overwrites the earlier save.
C. Lock the draft so only one person can open it for editing.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Refuse the later save when the draft changed after that person loaded it, tell them the draft changed, and keep the saved draft.

## Consolidated Summary Confirmation

- Q1, forecaster persona beside an existing user: A. Keep each user's existing employee, manager, or pilot_admin role. Store an optional Project Manager or Management persona beside it. A user with no forecaster persona keeps only the existing productivity features. Every pilot_admin is the forecaster System Admin.
- Q2, project ownership reassignment: A. The System Admin can reassign a project's owner to another Project Manager from Users & roles. The reassignment is written to the audit log. A Project Manager who still owns projects still cannot change persona.
- Q3, starting projects and forecast months: A. Seed the Project Phoenix demo projects, baselines, and forecasts in advance. The forecast window is the next three calendar months from today in Asia/Kolkata, and the demo forecasts are placed in that window so one month is submitted and the other two are not started.
- Q4, releasing more people than a project has: A. Reject a release that would make the projected headcount for that role and technology negative, and say which row caused it.
- Q5, personal data in free text: A. Reject email addresses and phone-number patterns in the month note, the skills field, and the editable advisor draft, and show the personal-data hint on each of those fields.
- Q6, advisor unavailable: A. Show that the advisor draft is unavailable and offer another try. The skill matcher stays usable, and no forecast data changes.
- Q7, org report response time: A. The org report returns in under 2 seconds for 95 percent of requests when about 50 projects each have 3 months and about 10 forecast rows per month.
- Q8, two people editing the same draft month: A. Refuse the later save when the draft changed after that person loaded it, tell them the draft changed, and keep the saved draft.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
