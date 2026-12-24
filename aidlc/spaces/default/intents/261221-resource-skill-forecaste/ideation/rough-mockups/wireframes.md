# Rough Mockups: Wireframes

## Upstream Context

These wireframes follow `intent-statement.md`, `scope-document.md`, and `intent-backlog.md`. They describe the forecaster screens that join the existing Employee Productivity Assistant, using the existing login and session. Projects and baselines are provided in advance, so no screen offers project creation. Existing productivity screens keep their current look and remain available.

The screens follow the layout of the Project Forecaster folder. The mockups target desktop browsers and WCAG 2.1 AA. [Q1] [Q3] [Q4] [Q5] [Q6] [Q7]

## Information Architecture

```text
Employee Productivity Assistant
|
+-- Sign in (existing login)
|
+-- Productivity (existing)
|   +-- Tasks
|   +-- Daily summary
|   +-- Weekly summary
|   +-- Admin (pilot_admin)
|
+-- Resource & Skill Forecaster
    +-- Projects
    |   +-- Project baseline
    |       +-- Forecast month
    |           +-- Add people form
    +-- Submission tracker
    +-- Org report
    |   +-- Export CSV
    +-- Reskill vs hire advisor
    |   +-- Matcher output
    |   +-- Agent recommendation
    +-- Users & roles (System Admin)
    +-- Audit & AI log (System Admin)
        +-- Audit trail
        +-- AI prompt & output log
    +-- Access denied
```

### Menus by persona

| Signed-in user | Forecaster menu | Landing page after sign-in |
|---|---|---|
| Project Manager | Projects | Projects |
| Management | Projects, Submission tracker, Org report, Reskill vs hire advisor | Org report |
| System Admin (existing pilot_admin) | Projects, Submission tracker, Org report, Reskill vs hire advisor, Users & roles, Audit & AI log | Users & roles |
| Existing employee or manager with no forecaster persona | Existing productivity links | Existing Tasks page |

Every signed-in user also sees the existing productivity links: Tasks, Daily summary, and Weekly summary. The pilot_admin also keeps the existing Admin link. [Q7]

### Shared page frame

```text
+--------------------------------------------------------------------------+
| Resource & Skill Forecaster   Forecast window: Nov 2026, Dec 2026,       |
|                               Jan 2027          [initials] Name, persona |
|                                                           [ Sign out ]   |
+----------------------+---------------------------------------------------+
| MENU                 | URL /projects                                     |
|                      |                                                   |
| Tasks                | Page title (h1)                                   |
| Daily summary        | Short description                                 |
| Weekly summary       |                                                   |
| Admin                | Page content                                      |
| ----------------     |                                                   |
| Projects             |                                                   |
| Submission tracker   |                                                   |
| Org report           |                                                   |
| Reskill vs hire      |                                                   |
|   advisor            |                                                   |
| Users & roles        |                                                   |
| Audit & AI log       |                                                   |
+----------------------+---------------------------------------------------+
```

Only links the signed-in user can open appear in the menu. The current link is highlighted and marked as the current page.

## Screen 1: Sign in

The existing sign-in screen stays as it is: email, password, Sign in, Sign in with SSO, and Register.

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
- Successful sign-in sends each forecaster persona to its landing page.

Accessibility: the page title is the h1 inside the main landmark. Keyboard entry starts at the Email field, and each field has a visible label. Error text is announced.

## Screen 2: Projects

```text
+--------------------------------------------------------------------------+
| URL /projects                                                            |
| Projects                                                                 |
| Only projects you own. Open one to see its baseline and add monthly      |
| forecasts.                                                               |
| +----------------------------------------------------------------------+ |
| | PROJECT | PM | HEADCOUNT TL/DEV/QA/BA/SM | TECHNOLOGIES | FORECAST   | |
| |         |    |                           |              | BY MONTH   | |
| | Atlas   | Asha Menon | 1 / 6 / 2 / 1 / 1 | Java, React  | Nov ✓      | |
| | Claims Platform      |                   |              | Dec ✓      | |
| |                      |                   |              | Jan ✎      | |
| |                                                            [ Open ]  | |
| +----------------------------------------------------------------------+ |
| Month chips: ✓ submitted · ✎ draft only · – not started.                 |
| Projects owned by other PMs are hidden and return 403 by direct URL.     |
+--------------------------------------------------------------------------+
```

Management and the System Admin see every project, and the description says that the list is read-only for Management. A Project Manager sees only owned projects.

States:
- Empty: "You don't own any projects yet."
- Loading: placeholder rows keep the table shape.
- Error: a plain message says the projects could not be loaded and offers a retry.

Accessibility: h1 "Projects" in the main landmark, alongside the navigation landmark. The table has column headers. Each month chip shows its status as text or a symbol with a text label, and the Open button names its project.

## Screen 3: Project baseline

```text
+--------------------------------------------------------------------------+
| URL /projects/P1                                                         |
| [ <- Projects ]                                                          |
| Atlas   Owner · can edit                          [ Forecast Jan 2027 ]  |
| Claims Platform · PM Asha Menon                                          |
|                                                                          |
| Current baseline · headcount by role             Last updated 14 Oct     |
| +----------+ +----------+ +----------+ +----------+ +----------+         |
| |TECH LEAD | |DEVELOPER | |QA        | |BUSINESS  | |SCRUM     |         |
| |    1     | |    6     | |    2     | |ANALYST 1 | |MASTER/PM1|         |
| +----------+ +----------+ +----------+ +----------+ +----------+         |
|                                                                          |
| Baseline by technology and skills                                        |
| +----------------------+ +----------------------+ +------------------+   |
| | Java                 | | React                | | Selenium         |   |
| | Spring Boot Hibernate| | Redux TypeScript     | | TestNG           |   |
| | Tech Lead 1 Dev 4    | | Developer 2          | | QA 2             |   |
| +----------------------+ +----------------------+ +------------------+   |
|                                                                          |
| Forecast by month                                                        |
| [ Nov 2026  +2  Submitted v1 ] [ Dec 2026 +1 Submitted v1 ]              |
| [ Jan 2027  +4  Draft only ]                                             |
+--------------------------------------------------------------------------+
```

Management sees "Read-only" beside the project name. The month cards open the forecast for that month.

Accessibility: h1 is the project name, and the section titles are h2. Month cards are links with the month and status in their names.

## Screen 4: Forecast month

```text
+--------------------------------------------------------------------------+
| URL /projects/P1/forecast?month=2027-01                                  |
| [ <- Atlas baseline ]                                                    |
| Forecast · Atlas                                                         |
| Add or release people month by month. Each row is one technology, its    |
| skills and one role. Submit every month, even when nothing changes.      |
|                                                                          |
| [ Nov 2026 +2 Submitted v1 ] [ Dec 2026 +1 Submitted v1 ]                |
| [ Jan 2027 +4 Draft only ]                                               |
|                                                                          |
| Jan 2027  Draft only   Last saved 22 Oct 2026, 15:20   [+ Add people]    |
|                                                                          |
| Tech Lead          2 rows · Java, React   Current 1 · change +2 · After 3|
|                                                         [ + Add row ]    |
|   Java   Spring Boot, Microservices   +1   75%   New project  Edit Remove|
|   React  Redux, Micro-frontends       +1   75%   New project  Edit Remove|
|                                                                          |
| Developer                       Current 6 · change +2 · After Jan 10     |
|   Java   Spring Boot              +2   75%   New project  Edit Remove    |
|                                                                          |
| QA                              Current 2 · change 0 · After Jan 2       |
|   No change this month.                                                  |
| Business Analyst                No change this month.                    |
| Scrum Master / PM               No change this month.                    |
|                                                                          |
| Month note                                                               |
| [________________________________________________]                       |
| Do not enter names, emails or phone numbers.                 0/280       |
|                                                                          |
| Jan 2027 net change: +4                     [ Save draft ] [ Submit ]    |
+--------------------------------------------------------------------------+
```

Submitted month:

```text
| Nov 2026  Submitted v1   Last saved 20 Oct 2026, 17:02                   |
| [lock] Nov 2026 submitted v1 on 20 Oct 2026, 17:02. Rows are locked and  |
| visible in the org report. Revising creates a new version; v1 stays      |
| unchanged.                                                               |
| Rows are shown without Edit or Remove.                                   |
| Nov 2026 net change: +2                    [ Revise Nov (creates v 2) ]  |
```

Read-only for Management:

```text
| Read-only. Only this project's PM (or System Admin) can edit.            |
| Management sees it for visibility.                                       |
```

States:
- A role with no rows says "No change this month."
- A month with no rows can still be submitted as "no change".
- Validation errors appear beside the field that caused them.
- A note longer than 280 characters shows how far it is over the limit, and saving is unavailable until it is shortened.
- A note containing personal data is refused with a message beside the note.

Accessibility: h1 "Forecast · Atlas", role groups as h2. Month tabs can be reached and selected with the keyboard. The note has a label and a description that gives the personal-data rule. Status banners are announced. Locked and read-only states are stated in text.

## Screen 5: Add people form

The form opens inside the forecast month page.

```text
+--------------------------------------------------------------------------+
| Add people · Jan 2027                                                [x] |
| Each row is one role on one technology. Add as many rows as you need.    |
|                                                                          |
| Row 1 · Developer on Java                                                |
| Role        (Tech Lead) (Developer) (QA) (Business Analyst) (SM / PM)    |
| Technology  (Used on this project) (New to this project)                 |
|             (Java) (React) (Selenium) (Business Analysis) (Agile/Scrum)  |
| Skills within Java   [ Spring Boot, JUnit ]                              |
| Change (±) [ 2 ]   Probability % [ 80 ]                                  |
| Reason      (New project) (Existing account growth / reduction)          |
|                                                                          |
| [ + Another Developer on a different technology ] [ + Add another row ]  |
| [ Add to Jan 2027 ]  [ Cancel ]                                          |
+--------------------------------------------------------------------------+
```

Validation messages sit under their fields: "Pick a role", "Pick a technology for this row", "Required" for change, "Required" for probability, and "Choose a reason".

Accessibility: the form has a heading, every control has a label, and errors are linked to their fields. Closing the form returns keyboard focus to the button that opened it.

## Screen 6: Submission tracker

```text
+--------------------------------------------------------------------------+
| URL /tracker                                                             |
| Submission tracker                                                       |
| Every project submits every month, including "no change". Draft-only     |
| counts as not submitted.                                                 |
|                                                                          |
| +-------------------+ +-------------------+ +-------------------+        |
| | NOV 2026      2   | | DEC 2026      2   | | JAN 2027      4   |        |
| | of 5 projects not | | of 5 projects not | | of 5 projects not |        |
| | yet submitted     | | yet submitted     | | yet submitted     |        |
| +-------------------+ +-------------------+ +-------------------+        |
|                                                                          |
| PROJECT | PM | NOV 2026 | DEC 2026 | JAN 2027 |                          |
| Atlas   | Asha Menon | Submitted v1 | Submitted v1 | Draft only | [View] |
| Nova    | Asha Menon | Draft only   | Not started  | Not started| [View] |
| Orion   | Rahul Verma| Submitted v1 | Submitted v1 | Submitted ·| [View] |
|         |            |              |              | no change  |        |
+--------------------------------------------------------------------------+
```

The menu shows a count of projects that are not yet submitted beside Submission tracker.

Accessibility: h1 "Submission tracker". Status chips include text. View buttons name their project.

## Screen 7: Org report

```text
+--------------------------------------------------------------------------+
| URL /report                                                              |
| Org report                                            [ Export CSV ]     |
| Submitted forecasts only · Nov 2026 only                                 |
|                                                                          |
| VIEW        (Monthly) (3-month consolidated)   (Nov 2026)(Dec)(Jan)      |
| ROLE        (All) (Tech Lead) (Developer) (QA) (Business Analyst) (SM/PM)|
| TECHNOLOGY  (All) (.NET) (Business Analysis) (Java) (Python) (React) ... |
| PROJECT     (All) (Atlas) (Nova) (Orion) (Vega) (Lyra)                   |
|                                                                          |
| +------------+ +------------+ +------------+ +-------------------------+ |
| | ADDITIONS  | | DELETIONS  | | NET        | | HIRE VS RESKILL SIGNAL  | |
| | +5         | | -3         | | +2         | | Reskill/redeploy 2      | |
| |            | |            | |            | | Hire 2 · Review 1       | |
| +------------+ +------------+ +------------+ +-------------------------+ |
|                                                                          |
| Overall by role                   Month by month · next 3 months         |
| ROLE | ADDITIONS | DELETIONS | NET    MONTH | ADDITIONS | DELETIONS | NET|
|                                                                          |
| By technology and skills                                                 |
| TECHNOLOGY | SKILLS REQUESTED | ADDITIONS | DELETIONS | NET | SIGNAL     |
|                                                                          |
| Submitted lines                                                          |
| MONTH | PROJECT | ROLE | TECHNOLOGY | SKILLS | CHANGE | PROB. | REASON   |
|                                                                          |
| Not included (no submitted forecast): Nova Nov (draft), Vega Nov         |
| (not started). Drafts never appear in reports.                           |
+--------------------------------------------------------------------------+
```

The 3-month consolidated view adds the three months together and says that all three months are included with the role, technology, and project filters applied.

States:
- No submitted forecast matches the filters: "No submitted lines match these filters."
- Export uses the filters currently selected.

Accessibility: h1 "Org report". Filter groups have labels. Tables have headers. Positive and negative changes show a sign as well as colour. The signal is written as text.

## Screen 8: Reskill vs hire advisor

```text
+--------------------------------------------------------------------------+
| URL /advisor                                                             |
| Reskill vs hire advisor   P1 · later phase                               |
| The matcher pairs released people with new demand by role, technology   |
| and skills. The advisor drafts a recommendation that Management can      |
| edit before accepting.                                                   |
|                                                                          |
| 1 · Matcher output (deterministic, all 3 months)                         |
| DEMAND | SKILLS NEEDED | QTY | SOURCE | DECISION | EFFORT | DIFFICULTY   |
| Atlas · Nov · Developer · React | Redux, TypeScript | 1 |                |
|   Orion · .NET (released Nov) | Reskill | 30 days | Medium               |
| Lyra · Nov · Tech Lead · Java | Spring Boot, Kafka | 1 |                 |
|   No matching release | Hire | – | –                                     |
| Lyra · Nov · Developer · Python | Pandas, FastAPI | 1 |                  |
|   Orion · .NET (released Nov) | Unclassified | – | –                     |
|                                                                          |
| 2 · Agent recommendation                        [ Draft recommendation ] |
|                                                                          |
| AI-generated · review before use                                         |
| Summary of additions, reskilling, hiring, and decisions needed.          |
| RECOMMENDATIONS                                                          |
|   Reskill  1 × Developer · React ...                                     |
|   Hire     1 × Tech Lead · Java ...                                      |
|   Review   1 × Developer · Python ...                                    |
| TRAINING OUTLINE                                                         |
|   [ outline card ] [ outline card ] [ outline card ]                     |
| [ Accept ] [ Edit draft ] [ Reject ]                                     |
+--------------------------------------------------------------------------+
```

States:
- Before drafting: the recommendation section explains that the advisor drafts a recommendation and offers "Draft recommendation".
- While drafting: the button shows that a draft is being prepared.
- Draft unavailable: a message says the recommendation could not be drafted and offers another try. Matcher output remains visible.
- Editing: the draft text becomes editable, and saving records it as accepted with edits.
- Rejected: the draft is marked rejected and is not used.
- The draft is not used until Management accepts it.

Accessibility: h1 "Reskill vs hire advisor", and the two sections are h2. Decision labels are text. The AI-generated label is text. Accept, Edit draft, and Reject are buttons with clear names.

## Screen 9: Users & roles

```text
+--------------------------------------------------------------------------+
| URL /users                                                               |
| Users & roles                                                            |
| System Admin assigns personas. Management users have an org-wide,        |
| read-only view of every project and report.                              |
|                                                                          |
| USER | PERSONA | OWNS                                                    |
| Asha Menon   (Project Manager) (Management) (System Admin) | Atlas, Nova |
| Kiran Rao    (Project Manager) (Management) (System Admin) | –           |
| System Admin (Project Manager) (Management) (System Admin) | –           |
|                                                                          |
| A PM who owns projects can't change persona until the projects are       |
| reassigned. Role changes are written to the audit log.                   |
+--------------------------------------------------------------------------+
```

Existing employee and manager users can appear in the list so the System Admin can give them a forecaster persona. Their existing productivity role remains.

States:
- A persona change for a Project Manager who owns projects is refused, and the message explains that the projects must be reassigned first.
- A successful change updates the selected persona and says that the change was recorded.

Accessibility: h1 "Users & roles". Persona choices are grouped and labelled for each user, and the selected persona is shown with text and an outline. The result of a change is announced.

## Screen 10: Audit & AI log

```text
+--------------------------------------------------------------------------+
| URL /audit                                                               |
| Audit & AI log                                                           |
| Immutable. Every forecast row added, edited, removed and submitted,      |
| every role change, and every agent prompt and output.                    |
|                                                                          |
| [ Audit trail (13) ] [ AI prompt & output log (1) ]                      |
|                                                                          |
| PROJECT (All) (Atlas) (Nova) (Orion) (Vega) (Lyra)                       |
| DATE    (All) (20 Oct) (21 Oct) (22 Oct)                                 |
|                                                                          |
| WHEN | WHO | ACTION | PROJECT | MONTH | LINE | BEFORE | AFTER            |
| 22 Oct 2026, 15:20 | Asha Menon | Add | Atlas | Jan 2027 |               |
|   Developer · Java | — | +2 · 75% · New project · Spring Boot            |
| 22 Oct 2026, 11:05 | System Admin | Role change | — | — | — |            |
|   L&D Lead | Management                                                  |
+--------------------------------------------------------------------------+
```

AI prompt and output log:

```text
| ID | WHEN | WHO | PROMPT | OUTPUT | DECISION |
| AI-0001 | 21 Oct 2026, 15:10 | Kiran Rao | prompt text | recommendation |
|   Rejected by Kiran Rao · discarded                                       |
```

The log has no edit or delete controls.

States:
- No entries match the filters: "No audit entries match these filters."

Accessibility: h1 "Audit & AI log". The two tabs can be switched with the keyboard and identify the selected tab. Tables have headers, and actions are written as text.

## Screen 11: Access denied

```text
+----------------------------------------------------------+
| 403 · Access denied                                      |
| You don't have access to this page                       |
| Your persona (Project Manager) can't open Org report.    |
| No data was sent, even though the URL was typed directly.|
| Requested /report                                        |
| [ Go to my home page ]                                   |
+----------------------------------------------------------+
```

Accessibility: h1 "You don't have access to this page". The button leads to the persona's landing page.

## Existing productivity screens

Tasks, Daily summary, Weekly summary, and Admin keep their current layout and look. The forecaster links appear beside their existing navigation links according to the signed-in user's persona.

## Assumptions & Open Questions

None.
