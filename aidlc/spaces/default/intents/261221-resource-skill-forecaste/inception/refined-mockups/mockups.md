# Refined Mockups

## Upstream Context

These mockups refine `wireframes.md` and `user-flow.md`. They follow `stories.md`, `requirements.md`, and `team-practices.md`. The forecaster stays inside the existing Employee Productivity Assistant. Projects and baselines are provided in advance, so no screen creates a project or edits a baseline. Existing productivity screens keep their current layout.

The illustrated forecast window is January 2027, February 2027, and March 2027, which is the next three calendar months after December 2026 in Asia/Kolkata. The window moves with the calendar. The demo seed places the submitted Phoenix forecast in the first month of that window.

Corrections carried from the rough mockups:

- The advisor page title is "Reskill vs hire advisor". It does not say "later phase".
- Users & roles includes project reassignment.
- Matcher and report labels are Redeploy, Reskill, Hire, and Unclassified. The label Review is not used.
- The month note, the skills field, and the editable advisor draft each warn against personal data.
- Each role tile states that After includes earlier submitted months.

## Story coverage

| Story | Screen |
|---|---|
| US1.1 Sign in and land on the persona home | Sign in and shared frame |
| US1.2 Open only the pages my persona allows | Shared frame and Access denied |
| US2.1 View projects and baseline | Projects and Project baseline |
| US2.2 Start from provided demo projects | Projects and Project baseline |
| US3.1 Add forecast rows | Forecast month and Add people dialog |
| US3.2 Edit and remove draft rows and save a note | Forecast month and Add people dialog |
| US3.3 Submit a forecast month | Forecast month |
| US3.4 Revise a submitted month | Forecast month |
| US4.1 Track submissions | Submission tracker |
| US5.1 Review the org report | Org report |
| US5.2 Export the org report | Org report |
| US6.1 See how released people can meet demand | Reskill vs hire advisor |
| US7.1 Draft and review an advisor recommendation | Reskill vs hire advisor |
| US8.1 Change a user's forecaster persona | Users & roles |
| US8.2 Reassign project ownership | Users & roles |
| US9.1 Review the audit log | Audit & AI log |
| US10.1 Keep existing productivity features | Existing productivity screens |
| US11.1 Tell loading, empty, and error apart | Every forecaster screen |

## Information Architecture

```text
Employee Productivity Assistant
|
+-- Sign in (existing login)                         US1.1
|
+-- Productivity (existing)
|   +-- Tasks
|   +-- Daily summary
|   +-- Weekly summary
|   +-- Admin (pilot_admin)                          US10.1
|
+-- Resource & Skill Forecaster
    +-- Projects /projects                           US2.1, US2.2
    |   +-- Project baseline /projects/:id           US2.1
    |       +-- Forecast month /projects/:id/forecast/:month
    |           +-- Add people dialog                US3.1
    |           +-- Edit row dialog                  US3.2
    |           +-- Submit and Revise                US3.3, US3.4
    +-- Submission tracker /tracker                  US4.1
    +-- Org report /report                           US5.1, US5.2
    +-- Reskill vs hire advisor /advisor             US6.1, US7.1
    +-- Users & roles /users                         US8.1, US8.2
    +-- Audit & AI log /audit                        US9.1
    +-- Access denied /denied                        US1.2
```

Text fallback: sign-in leads to the persona home. Projects opens a project baseline, and the baseline opens a forecast month. The tracker, org report, advisor, Users & roles, and Audit & AI log are separate pages.

### Menus by persona

| Signed-in user | Productivity links | Forecaster links | Home after sign-in |
|---|---|---|---|
| Project Manager | Tasks, Daily summary, Weekly summary | Projects | Projects |
| Management | Tasks, Daily summary, Weekly summary | Projects, Submission tracker, Org report, Reskill vs hire advisor | Org report |
| System Admin (pilot_admin) | Tasks, Daily summary, Weekly summary, Admin | Projects, Submission tracker, Org report, Reskill vs hire advisor, Users & roles, Audit & AI log | Users & roles |
| Employee or manager with no forecaster persona | Tasks, Daily summary, Weekly summary | None | Tasks |

## Shared frame

```text
+--------------------------------------------------------------------------------------------------+
| Employee Productivity Assistant   Tasks  Daily summary  Weekly summary  Admin                    |
|                                   Projects  Submission tracker  Org report  Reskill vs hire advisor |
|                                   Users & roles  Audit & AI log                                    |
| Forecast window: Jan 2027, Feb 2027, Mar 2027          Sahil Thukral · Management   [ Sign out ] |
+----------------------+---------------------------------------------------------------------------+
| MENU                 | Org report                                                    [ Export CSV ] |
|                      |                                                                           |
| PRODUCTIVITY         | Page content                                                              |
| Tasks                |                                                                           |
| Daily summary        |                                                                           |
| Weekly summary       |                                                                           |
| Admin                |                                                                           |
|                      |                                                                           |
| FORECASTER           |                                                                           |
| Projects             |                                                                           |
| Submission tracker 2 |                                                                           |
| Org report           |                                                                           |
| Reskill vs hire      |                                                                           |
|   advisor            |                                                                           |
| Users & roles        |                                                                           |
| Audit & AI log       |                                                                           |
+----------------------+---------------------------------------------------------------------------+
```

- The existing top header remains on every signed-in page. It lists the productivity links and the forecaster links that user can open. [Q1]
- Forecaster pages also show a left menu with the same links, grouped as Productivity and Forecaster. Existing productivity pages keep their current top-header-only layout. [Q1]
- The header shows the signed-in user's name, the forecaster persona when one is present, and the forecast window.
- The brand link opens that user's home page.
- The current page is marked in both menus with text styling and `aria-current="page"`.
- Submission tracker shows a count of active projects that have not yet submitted the first month of the window. The count has a text alternative, such as "2 projects not submitted for January 2027".
- The advisor link has no "P1" or "later phase" badge.
- Forecaster pages use a content width up to 1280px. Productivity pages keep their current width. [Q5]
- Forecaster screens use the existing colours, type, buttons, cards, fields, and banners. [Q2]

### Shared screen states

Every forecaster screen has these states. [Q4] [US11.1]

| State | What the user sees |
|---|---|
| Loading | Skeleton rows or tiles in the shape of the content, and the text "Loading projects…" or the matching page name. |
| Empty | A plain sentence that says what is missing. No create-project action. |
| Error | A banner that says what failed and a Retry button. This is not the empty state. |
| Populated | The screen's normal content. |
| Partial | Long text wraps. Missing skills say "No skills specified". A role with no people shows 0. |
| Session expired | The existing sign-in page. Previously saved forecast data remains. |

## Screen 1: Sign in

Stories: US1.1, US10.1

The existing sign-in screen stays as it is.

```text
+-------------------------------------------+
| Sign in                                   |
| Continue to your tasks and AI summaries.  |
|                                           |
| Email     [________________________]      |
| Password  [________________________]      |
|                                           |
| [ Sign in ]                               |
|                                           |
| Sign in with SSO                          |
| No account? Register                      |
+-------------------------------------------+
```

States:
- Invalid email or password: "Invalid email or password".
- Locked account: "Account temporarily locked. Try again later."
- Success with no allowed internal return path: Project Manager to Projects, Management to Org report, System Admin to Users & roles, and a user with no forecaster persona to Tasks.
- A requested internal path is opened only when that user is allowed to open it.

## Screen 2: Projects

Stories: US2.1, US2.2

```text
+--------------------------------------------------------------------------------------------------+
| Projects                                                                                         |
| Only projects you own. Open one to see its baseline and add monthly forecasts.                   |
|                                                                                                  |
| PROJECT   ACCOUNT              PM            TL / DEV / QA / BA / SM   TECHNOLOGIES              |
| Phoenix   Enterprise Platform  Pallav Jain   2 / 12 / 1 / 0 / 0        Java, React, .NET,        |
|                                                                        Manual Testing, Python    |
|           Jan 2027 Submitted v1   Feb 2027 Not started   Mar 2027 Not started        [ Open ]    |
+--------------------------------------------------------------------------------------------------+
```

- Project Manager description: "Only projects you own. Open one to see its baseline and add monthly forecasts."
- Management description: "Every active project. This list is read-only."
- System Admin description: "Every active project. Open one to see its baseline and forecasts."
- Month status chips use text: "Submitted v1", "Submitted · no change", "Draft only", "Not started".
- A month that already has a submitted version stays "Submitted v1" while a revision draft exists.
- A project with no technologies shows "Not set".
- There is no create-project action.

States:
- Empty for a Project Manager: "You don't own any projects yet."
- Empty for Management or System Admin: "No active projects are available."
- Loading: skeleton table rows and "Loading projects…"
- Error: "Projects could not be loaded." and [ Retry ]

## Screen 3: Project baseline

Stories: US2.1, US2.2

```text
+--------------------------------------------------------------------------------------------------+
| [ <- Projects ]                                                                                  |
| Phoenix   Owner · can edit                                                 [ Forecast Feb 2027 ]   |
| Enterprise Platform · PM Pallav Jain                                                             |
|                                                                                                  |
| Current baseline · headcount by role                                   Last updated 20 Oct 2026    |
| +-----------+ +-----------+ +-----------+ +-----------+ +-----------+                              |
| | TECH LEAD | | DEVELOPER | | QA        | | BUSINESS  | | SCRUM     |                              |
| |     2     | |    12     | |     1     | | ANALYST 0 | | MASTER/PM |                              |
| |           | |           | |           | |           | |     0     |                              |
| +-----------+ +-----------+ +-----------+ +-----------+ +-----------+                              |
|                                                                                                  |
| Baseline by technology and skills                                                                |
| TECHNOLOGY       SKILLS                 TECH LEAD  DEVELOPER  QA  BUSINESS ANALYST  SCRUM MASTER/PM|
| Java             Spring Boot, Kafka          1         2       0         0                 0       |
| React            Next.js, React              0         3       0         0                 0       |
| .NET             No skills specified         1         4       0         0                 0       |
| Manual Testing   No skills specified         0         0       1         0                 0       |
| Python           Data Engineering            0         3       0         0                 0       |
|                                                                                                  |
| Forecast by month                                                                                |
| [ Jan 2027  +2  Submitted v1 ] [ Feb 2027  Not started ] [ Mar 2027  Not started ]               |
| Earlier months                                                                                   |
| [ Dec 2026  Submitted v1  Outside forecast window · view only ]                                  |
+--------------------------------------------------------------------------------------------------+
```

- Management sees "Read-only" beside the project name and no edit action.
- The owning Project Manager sees "Owner · can edit". The System Admin sees "System Admin · can edit".
- [ Forecast Feb 2027 ] opens the first month in the window that is not submitted. If every month is submitted, it opens the last month of the window.
- Earlier months appear only when a stored forecast exists outside the window. Those months are view-only.
- Baseline headcount cannot be edited.

States:
- No baseline groups: every role shows 0 and the page says "The baseline is not set."
- Loading: skeleton tiles and "Loading baseline…"
- Error: "This project's baseline could not be loaded." and [ Retry ]
- Another Project Manager's project: Access denied.

## Screen 4: Forecast month

Stories: US3.1, US3.2, US3.3, US3.4

Draft month:

```text
+--------------------------------------------------------------------------------------------------+
| [ <- Phoenix baseline ]                                                                          |
| Forecast · Phoenix                                                                               |
| Add or release people month by month. Each row is one role on one technology. Submit every       |
| month, even when nothing changes.                                                                |
|                                                                                                  |
| [ Jan 2027 +2 Submitted v1 ] [ Feb 2027 +1 Draft only ] [ Mar 2027 Not started ]                 |
|                                                                                                  |
| Feb 2027  Draft only   Last saved 23 Dec 2026, 14:10                         [ + Add people ]      |
|                                                                                                  |
| TECH LEAD                                                                                        |
| Current 2 · This month 0 · After 2                                                               |
| After includes earlier submitted months.                                                         |
| No change this month.                                                            [ + Add row ] |
|                                                                                                  |
| DEVELOPER                                                                                        |
| Current 12 · This month +1 · After 14                                                            |
| After includes earlier submitted months.                                                         |
| Java   Spring Boot, Kafka   +1   80%   Existing account                     [ Edit ] [ Remove ]   |
|                                                                                  [ + Add row ] |
| QA                                                                                               |
| Current 1 · This month 0 · After 2                                                               |
| After includes earlier submitted months.                                                         |
| No change this month.                                                            [ + Add row ] |
| BUSINESS ANALYST   Current 0 · This month 0 · After 0 · After includes earlier submitted months. |
| SCRUM MASTER / PM  Current 0 · This month 0 · After 0 · After includes earlier submitted months. |
|                                                                                                  |
| Month note (optional)                                                                            |
| [______________________________________________________________________________]                 |
| Do not enter email addresses or phone numbers.                                         0/280      |
|                                                                                                  |
| Feb 2027 net change: +1                                      [ Save draft ] [ Submit Feb 2027 ]    |
+--------------------------------------------------------------------------------------------------+
```

The Developer tile is Current 12, earlier submitted January +1, this month +1, After 14. The QA tile is Current 1, earlier submitted January +1, this month 0, After 2.

Submitted month:

```text
| Jan 2027  Submitted v1   Submitted by Pallav Jain on 22 Dec 2026, 17:25                          |
| Jan 2027 submitted v1. Rows are locked and visible in the org report. Revising creates a new     |
| draft version. v1 stays unchanged and remains the version in the org report until the revision   |
| is submitted.                                                                                    |
| Rows are shown without Edit or Remove.                                                           |
| Jan 2027 net change: +2                                              [ Revise Jan 2027 ]           |
```

Revision draft:

```text
| Jan 2027  Revision draft v2                                                                      |
| You are editing revision draft v2. The org report still uses submitted v1 until this revision    |
| is submitted.                                                                                    |
| Rows can be edited.                                          [ Save draft ] [ Submit revision v2 ] |
```

Management:

```text
| Read-only. Only this project's Project Manager or a System Admin can edit.                       |
```

Month outside the window:

```text
| Dec 2026  Submitted v1   Outside forecast window                                                 |
| This month has left the forecast window. It can be viewed and cannot be edited.                  |
```

States:
- Not started: the month has no rows. An editor can add people or submit it as no change.
- A role with no rows: "No change this month."
- Unsaved note: "Unsaved note" beside Save draft.
- Conflict: "This draft changed after you loaded it. Your changes were not saved." [ Reload latest draft ]
- Save failed: "The draft could not be saved. The previously saved draft is unchanged." [ Retry ]
- Loading: skeleton role tiles and "Loading forecast…"

## Screen 5: Add people dialog

Story: US3.1

```text
+----------------------------------------------------------------------------------+
| Add people · Feb 2027                                                      [x]   |
| Each row is one role on one technology.                                          |
|                                                                                  |
| Row 1                                                                            |
| Role         (Tech Lead) (Developer) (QA) (Business Analyst) (Scrum Master / PM) |
| Technology   (Used on this project) (New to this project)                        |
|              [ Java v ]                                                          |
| Skills       [ Spring Boot, Kafka ]                                              |
|              Suggestions: Spring Boot, Hibernate, JUnit, JVM internals, Kafka    |
|              Do not enter email addresses or phone numbers.                      |
| Change       [ +1 ]     Probability % [ 80 ]                                     |
| Reason       (New project) (Existing account)                                    |
|                                                                                  |
| [ + Add another row ]                                                            |
| [ Add to Feb 2027 ]  [ Cancel ]                                                  |
+----------------------------------------------------------------------------------+
```

- Technology choices are only .NET, Java, Python, Node.js, Angular, React, Manual Testing, Selenium, Power BI, SQL Server, Business Analysis, and Agile / Scrum.
- Skill suggestions come from that technology's baseline skills and the seeded skill list.
- Change is a non-zero whole number. Probability is 0 to 100.
- Edit row uses the same dialog with one row already filled.
- Validation messages sit under the field: "Pick a role", "Pick a technology for this row", "Change must be a non-zero whole number", "Probability must be from 0 to 100", "Choose a reason".
- A release that would make projected headcount negative: "Developer on .NET would go below zero. This row was not saved."
- Personal data: "Remove the email address or phone number from Skills."

## Screen 6: Submission tracker

Story: US4.1

```text
+--------------------------------------------------------------------------------------------------+
| Submission tracker                                                                               |
| Every project submits every month, including no change. Draft only counts as not submitted.      |
|                                                                                                  |
| +----------------------+ +----------------------+ +----------------------+                         |
| | JAN 2027             | | FEB 2027             | | MAR 2027             |                         |
| | 0 of 1 not submitted | | 1 of 1 not submitted | | 1 of 1 not submitted |                         |
| +----------------------+ +----------------------+ +----------------------+                         |
|                                                                                                  |
| PROJECT | PM          | JAN 2027       | FEB 2027     | MAR 2027     |                           |
| Phoenix | Pallav Jain | Submitted v1   | Not started  | Not started  | [ View Phoenix ]          |
+--------------------------------------------------------------------------------------------------+
```

- Status text is Submitted vN, Submitted · no change, Draft only, or Not started.
- A submitted month with a revision draft stays Submitted with that submitted version.
- View opens the forecast month. Management sees it read-only.

States:
- Empty: "No active projects are available."
- Loading: skeleton rows and "Loading submission tracker…"
- Error: "The submission tracker could not be loaded." [ Retry ]

## Screen 7: Org report

Stories: US5.1, US5.2

```text
+--------------------------------------------------------------------------------------------------+
| Org report                                                                       [ Export CSV ]  |
| Submitted forecasts only                                                                         |
|                                                                                                  |
| View        (Monthly) (3-month consolidated)                                                     |
| Month       (Jan 2027) (Feb 2027) (Mar 2027)                                                     |
| Role        [ All v ]   Technology [ All v ]   Project [ All v ]               [ Clear filters ] |
|                                                                                                  |
| +------------+ +------------+ +------------+ +-----------------------------------------------+   |
| | ADDITIONS  | | DELETIONS  | | NET        | | HIRE VS RESKILL SIGNAL                        |   |
| | +3         | | -1         | | +2         | | Redeploy 0 · Reskill 1 · Hire 2 · Unclassified 0| |
| +------------+ +------------+ +------------+ +-----------------------------------------------+   |
|                                                                                                  |
| Overall by role                                  Month by month · next 3 months                    |
| ROLE        ADDITIONS DELETIONS NET              MONTH      ADDITIONS DELETIONS NET               |
| Tech Lead        0         0      0              Jan 2027        +3        -1      +2              |
| Developer       +2        -1     +1              Feb 2027         0         0       0              |
| QA              +1         0     +1              Mar 2027         0         0       0              |
| Business Analyst 0         0      0              3-month total   +3        -1      +2              |
| Scrum Master/PM  0         0      0                                                              |
| Total           +3        -1     +2                                                              |
|                                                                                                  |
| By technology and skills                                                                         |
| TECHNOLOGY       SKILLS REQUESTED     ADDITIONS  DELETIONS  NET  SIGNAL                          |
| .NET             No skills specified       0         -1      -1  —                               |
| Java             Spring Boot, Kafka       +1          0      +1  Reskill 1                         |
| React            Next.js, React           +1          0      +1  Hire 1                            |
| Manual Testing   No skills specified      +1          0      +1  Hire 1                            |
|                                                                                                  |
| Submitted lines                                                                                  |
| MONTH     PROJECT  ROLE       TECHNOLOGY       SKILLS              CHANGE  PROB.  REASON           |
| Jan 2027  Phoenix  Developer  .NET             No skills specified    -1    60%    Existing account|
| Jan 2027  Phoenix  Developer  Java             Spring Boot, Kafka     +1    80%    Existing account|
| Jan 2027  Phoenix  Developer  React            Next.js, React         +1    70%    New project     |
| Jan 2027  Phoenix  QA         Manual Testing   No skills specified    +1    50%    Existing account|
|                                                                                                  |
| Not included (no submitted forecast): Phoenix Feb 2027 (not started), Phoenix Mar 2027           |
| (not started). Drafts never appear in reports.                                                   |
+--------------------------------------------------------------------------------------------------+
```

- Filters apply as soon as they change. Clear filters restores All. [Q8]
- Monthly view uses the selected month for additions, deletions, net, the signal, by-role, by-technology, and submitted lines.
- 3-month consolidated adds the three months. The month-by-month table always shows all three months and a 3-month total.
- The signal uses the four labels. Their counts add up to the additions for the same period and filters.
- Export CSV uses the filters currently selected.
- Positive and negative changes show a sign as well as colour.

States:
- No submitted data for the selection: "No submitted data for this selection." [ Clear filters ]
- Loading: skeleton tiles and "Loading org report…"
- Error: "The org report could not be loaded." [ Retry ]
- Export failed: "The CSV could not be exported." [ Retry export ]

## Screen 8: Reskill vs hire advisor

Stories: US6.1, US7.1

```text
+--------------------------------------------------------------------------------------------------+
| Reskill vs hire advisor                                                                          |
| The matcher pairs released people with new demand. The advisor drafts a recommendation that      |
| Management can edit before accepting.                                                            |
|                                                                                                  |
| Matcher output · submitted forecasts · all 3 months                                              |
| For each demanded person, the matcher prefers the same role and technology (Redeploy), then a    |
| directed reskill pair (Reskill), then any other release of that role (Unclassified), else Hire.  |
| DEMAND                              SKILLS NEEDED        QTY  SOURCE                    DECISION   |
| Phoenix · Jan 2027 · Developer ·    Spring Boot, Kafka    1   Phoenix · .NET released  Reskill    |
|   Java                                                        Jan 2027                 20 days · Low|
| Phoenix · Jan 2027 · Developer ·    Next.js, React        1   No matching release    Hire         |
|   React                                                                                          |
| Phoenix · Jan 2027 · QA ·           No skills specified   1   No matching release    Hire         |
|   Manual Testing                                                                                 |
| Every released person is allocated.                                                              |
|                                                                                                  |
| Advisor recommendation                                              [ Draft recommendation ]       |
|                                                                                                  |
| AI-generated · review before use                                                                 |
| SUMMARY                                                                                          |
| Reskill one released .NET Developer to Java. Hire one React Developer and one QA.                |
| RECOMMENDATIONS                                                                                  |
|   Reskill  1 × Developer · Java                                                                  |
|   Hire     1 × Developer · React                                                                 |
|   Hire     1 × QA · Manual Testing                                                               |
| TRAINING OUTLINE                                                                                 |
|   .NET to Java · 20 days · Low                                                                   |
| Do not enter email addresses or phone numbers.                                                  |
| [ Accept ] [ Edit draft ] [ Accept with edits ] [ Reject ]                                       |
| Accepting this draft does not change forecast rows.                                              |
+--------------------------------------------------------------------------------------------------+
```

- The matcher uses submitted forecasts only. Releases from any month in the window can cover demand. Each released person is used once. Skills do not change the pairing.
- Unallocated releases are listed under "Leftover releases".
- Before a draft: "Ask the advisor for a draft recommendation." [ Draft recommendation ]
- Drafting: "Preparing advisor draft…" The matcher stays usable.
- Unavailable: "The advisor draft is unavailable." [ Try again ]. The matcher stays usable.
- Output that does not have a summary, recommendations, and training outline is treated as unavailable.
- Rate limit: "You can start 5 advisor runs in 10 minutes. Try again later."
- Pending: "Pending review. This draft is not used until it is accepted."
- Accepted, Accepted with edits, and Rejected are shown as text.

## Screen 9: Users & roles

Stories: US8.1, US8.2

```text
+--------------------------------------------------------------------------------------------------+
| Users & roles                                                                                    |
| Assign a forecaster persona. The existing employee, manager, or pilot_admin role stays.          |
|                                                                                                  |
| USER            EMAIL                              EXISTING ROLE  FORECASTER PERSONA                |
| Pallav Jain     pallav.jain@forecaster.example     employee       (No forecaster persona)         |
|                                                                     (Project Manager) (Management)|
|                 Owns: Phoenix [ Reassign Phoenix ]                                               |
| Hari Shankar    hari.shankar@forecaster.example    employee       (No forecaster persona)         |
|                                                                     (Project Manager) (Management)|
|                 Owns: —                                                                          |
| System Admin    admin@forecaster.example           pilot_admin    System Admin · fixed            |
|                                                                                                  |
| A Project Manager who owns projects cannot change persona until those projects are reassigned.   |
+--------------------------------------------------------------------------------------------------+
```

Reassign dialog:

```text
+------------------------------------------------------+
| Reassign Phoenix                               [x]   |
| Current owner: Pallav Jain                           |
| New owner [ Hari Shankar · Project Manager v ]      |
| The new owner will see Phoenix. The previous owner  |
| will not.                                            |
| [ Reassign Phoenix ]  [ Cancel ]                     |
+------------------------------------------------------+
```

- Only other Project Managers are offered as the new owner.
- A persona change for a Project Manager who owns projects is refused: "Reassign this Project Manager's projects before changing the persona."
- A successful persona change says "Persona updated and recorded in the audit log."

## Screen 10: Audit & AI log

Story: US9.1

```text
+--------------------------------------------------------------------------------------------------+
| Audit & AI log                                                                                   |
| Insert-only. Forecast changes, persona changes, ownership reassignment, and advisor runs.         |
|                                                                                                  |
| [ Audit trail ] [ AI log ]                                                                       |
| Project [ All v ]   Date [ All v ]                                               [ Clear filters ] |
|                                                                                                  |
| WHEN                  WHO           ACTION        PROJECT  MONTH     LINE                 BEFORE  AFTER |
| 22 Dec 2026, 17:25    Pallav Jain   Submit        Phoenix  Jan 2027  —                  Draft v1  Submitted v1 |
| 22 Dec 2026, 17:10    Pallav Jain   Add row       Phoenix  Jan 2027  Developer · Java   —       +1 · 80% · Existing account · Spring Boot, Kafka |
| 21 Dec 2026, 11:05    System Admin  Reassign      Phoenix  —         —                  Pallav Jain  Hari Shankar |
+--------------------------------------------------------------------------------------------------+
```

AI log:

```text
| WHEN                WHO            MODEL                    DECISION          PROMPT   OUTPUT |
| 23 Dec 2026, 14:20  Sahil Thukral  gemini-3.5-flash-lite  Pending review    …        …      |
```

- Entries are newest first.
- There are no edit or delete controls.
- Empty: "No audit rows match these filters."
- AI log decisions: Pending review, Accepted, Accepted with edits, Rejected.

## Screen 11: Access denied

Story: US1.2

```text
+----------------------------------------------------------+
| You don't have access to this page                       |
| Your persona (Project Manager) can't open Org report.   |
| No project or forecast data was sent.                    |
| [ Go to Projects ]                                       |
+----------------------------------------------------------+
```

The button goes to that user's home page.

## Existing productivity screens

Story: US10.1

Tasks, Daily summary, Weekly summary, and Admin keep their current layout. Their top header also shows the forecaster links the signed-in user can open. [Q1]

## Responsive behavior

[Q5]

| Width | Forecaster pages |
|---|---|
| 1024px and wider | Left menu beside the content. Content width up to 1280px. |
| Below 1024px | The left menu moves under the header and wraps. Role tiles wrap. Wide tables scroll inside their own region. |
| 200% browser zoom | Every forecaster action stays reachable. |

Existing productivity pages keep their current width.

## Assumptions & Open Questions

None.
