# User Stories

These stories follow `requirements.md`, `business-overview.md`, `component-inventory.md`, and `team-practices.md`. Each story uses Given/When/Then acceptance criteria. [Q1] [Q2]

Every forecaster story is Must Have. Stories are broken down by feature area, one vertical slice for each user goal. [Q2]

## FR1. Sign-in, personas, and navigation

### US1.1 Sign in and land on the persona home

**As a** Project Manager, Management user, or System Admin, **I want** to sign in with the existing login and land on my persona home, **so that** I reach the forecaster work for my persona.

**Priority:** Must Have
**Requirements:** FR1, FR1.1, FR1.2, FR1.3, FR1.4, FR1.6, NFR2
**Dependencies:** None

- **AC1.1.1** Given a Project Manager uses the existing Employee Productivity Assistant sign-in, when sign-in succeeds and no allowed internal return path was requested, then the Project Manager lands on Projects.
- **AC1.1.2** Given a Management user signs in, when sign-in succeeds, then Management lands on Org report. Given a System Admin signs in, then the System Admin lands on Users & roles.
- **AC1.1.3** Given an employee or manager with no forecaster persona signs in, when sign-in succeeds, then that user lands on Tasks and sees no forecaster links.
- **AC1.1.4** Given a signed-in user, when the shared menu is shown, then it shows the existing productivity links that user can already open and the forecaster links that user's persona can open.
- **AC1.1.5** Given a user who is not signed in, when that user opens a forecaster page, then the existing sign-in page is shown, and an unauthenticated forecaster API request returns 401 with no project or forecast data.
- **AC1.1.6** Given a persona change has been saved, when the affected user makes the next request, then the new persona applies without signing in again.

**INVEST:** Independent of other stories. Valuable because each persona starts in the right place. Testable through landing-page and menu checks.

### US1.2 Open only the pages my persona allows

**As a** Project Manager, **I want** pages outside my persona to be refused, **so that** I cannot open another person's project or the org report.

**Priority:** Must Have
**Requirements:** FR1.5, NFR2, NFR3, NFR4
**Dependencies:** US1.1

- **AC1.2.1** Given a Project Manager, when that Project Manager opens Org report, Users & roles, or Audit & AI log by typing the URL, then the access-denied page says the Project Manager cannot open that page and offers a way back to Projects.
- **AC1.2.2** Given a Management user, when that user calls a forecast write API, then the API returns 403 and changes nothing.
- **AC1.2.3** Given a forecaster screen, when a user uses the keyboard, then every forecaster action on that screen can be completed, and status is not shown by color alone.
- **AC1.2.4** Given current desktop Chrome, Edge, Firefox, or Safari, when a user opens a forecaster screen, then every forecaster action on that screen is available. [Q8]

**INVEST:** Testable access checks for each persona.

## FR2. Projects and baseline

### US2.1 View projects and baseline

**As a** Project Manager, **I want** to see the projects I own and each project's baseline headcount, **so that** I forecast from the current headcount.

**Priority:** Must Have
**Requirements:** FR2, FR2.1, FR2.2, FR2.3, FR2.4, FR2.7
**Dependencies:** US1.1

- **AC2.1.1** Given a Project Manager owns Phoenix, when that Project Manager opens Projects, then Phoenix shows its name, account, owner, baseline headcount for all five roles, technologies, and the status of each forecast month.
- **AC2.1.2** Given a Project Manager owns no project, when that Project Manager opens Projects, then the list says the user owns no projects.
- **AC2.1.3** Given a Project Manager, when that Project Manager opens another Project Manager's project by direct URL, then the request is refused with 403 and no project data.
- **AC2.1.4** Given Phoenix, when the project baseline is opened, then all five roles are shown, a role with no people shows 0, and each technology group shows its skills and headcount by role.
- **AC2.1.5** Given a baseline group with no skills, when the baseline is shown, then that group says "No skills specified". Given a project with no baseline groups, then every role shows 0 and the page says the baseline is not set.
- **AC2.1.6** Given a month that already has a submitted version and a later revision draft, when Projects or the tracker shows that month, then the status stays Submitted with that submitted version. [Q8]

**INVEST:** Independent view of provided projects.

### US2.2 Start from provided demo projects

**As a** System Admin, **I want** the Project Phoenix demo to be provided in advance, **so that** people can view a known baseline without creating projects.

**Priority:** Must Have
**Requirements:** FR2.5, FR2.6
**Dependencies:** US1.1

- **AC2.2.1** Given the demo seed has run, when Phoenix is opened, then its account is Enterprise Platform and its baseline is Java: 1 Tech Lead and 2 Developers; React: 3 Developers; .NET: 1 Tech Lead and 4 Developers; Manual Testing: 1 QA; Python: 3 Developers. [Q4]
- **AC2.2.2** Given the demo seed has run, then the first month of the forecast window is submitted with +1 Java Developer, +1 React Developer, +1 QA on Manual Testing, and −1 .NET Developer, and the other two months are not started.
- **AC2.2.3** Given users have changed the demo data, when the seed runs again, then existing records are not duplicated or overwritten, and the demo submission is not moved onto the new first month. [Q7]
- **AC2.2.4** Given any user, when that user looks for a way to create a project, then no create-project action exists.

**INVEST:** Covers the provided demo data.

## FR3. Monthly forecast

### US3.1 Add forecast rows

**As a** Project Manager, **I want** to add monthly headcount changes for a project I own, **so that** Management can see planned changes by technology and role.

**Priority:** Must Have
**Requirements:** FR3, FR3.1, FR3.2, FR3.5, FR3.6, FR3.12
**Dependencies:** US2.1

- **AC3.1.1** Given a draft month in the forecast window, when the owning Project Manager adds a row with a role, a technology, skills, a non-zero whole-number change, a probability from 0 to 100, and a reason, then the row is saved on that draft.
- **AC3.1.2** Given the Add people form, when the Project Manager chooses a technology, then the choices are the seeded technologies .NET, Java, Python, Node.js, Angular, React, Manual Testing, Selenium, Power BI, SQL Server, Business Analysis, and Agile / Scrum, and free-text technology is rejected. [Q4]
- **AC3.1.3** Given a chosen technology, when the skills field is opened, then suggestions come from that technology's baseline skills and the seeded skill list. [Q4]
- **AC3.1.4** Given a change of 0 or 1.5, or a probability of -1 or 101, when the row is saved, then the field is named in the error and nothing is stored.
- **AC3.1.5** Given a role tile, then Current is the baseline for that role, and After equals Current plus the net of the latest submitted earlier months in the window plus this month's change. The tile says that After includes earlier submitted months.
- **AC3.1.6** Given a release that would make projected headcount for that role and technology negative, when the row is saved, then the save is refused and the message names the row. Projected headcount is the baseline plus the net of the latest submitted earlier months plus the draft's own rows. A save is also refused when a later submitted month for that role and technology would go below zero. [Q5]
- **AC3.1.7** Given a month note, skills field, or editable advisor draft containing an email address or a run of 10 digits, when it is saved, then it is rejected. Ordinary skills text such as "Spring Boot, JUnit" is accepted. [Q8]
- **AC3.1.8** Given a forecast month that has left the rolling window, when an authorized viewer opens that month, then the stored forecast can still be viewed and cannot be edited. [Q7]

**INVEST:** Independent vertical slice for adding forecast rows.

### US3.2 Edit and remove draft rows and save a note

**As a** Project Manager, **I want** to edit or remove a draft row and save a month note, **so that** I can correct a forecast before submitting it.

**Priority:** Must Have
**Requirements:** FR3.3, FR3.4, FR3.10, FR3.11, FR3.12
**Dependencies:** US3.1

- **AC3.2.1** Given a draft row, when the owning Project Manager edits it with valid values, then the edited row is saved.
- **AC3.2.2** Given a draft row, when the owning Project Manager removes it and confirms, then the row is removed.
- **AC3.2.3** Given a month note of 280 characters, when it is saved, then it is stored. Given 281 characters, then the save is refused and the message says the limit is 280.
- **AC3.2.4** Given a draft changed after the editor loaded it, when that editor saves, then the save is refused, the message says the draft changed, and the already saved draft remains.
- **AC3.2.5** Given unsaved forecast input, when the editor leaves the month, then the system warns before discarding that input.

**INVEST:** Independent edit path.

### US3.3 Submit a forecast month

**As a** Project Manager, **I want** to submit a forecast month, including a month with no change, **so that** Management can count that month as submitted.

**Priority:** Must Have
**Requirements:** FR3.7, FR3.9
**Dependencies:** US3.1

- **AC3.3.1** Given a draft month, when the owning Project Manager submits it, then that version is locked and the submitter and time are recorded.
- **AC3.3.2** Given a draft month with no rows, when it is submitted, then it is recorded as submitted with no change.
- **AC3.3.3** Given a submitted month, when anyone tries to edit its submitted rows, then the edit is refused.
- **AC3.3.4** Given Management, when Management tries to submit a month, then the request is refused with 403.
- **AC3.3.5** Given a System Admin, when the System Admin submits any project's draft month, then the submit succeeds and the audit entry names the System Admin.

**INVEST:** Independent submit path.

### US3.4 Revise a submitted month

**As a** Project Manager, **I want** to revise a submitted month, **so that** I can prepare a correction without changing the version Management is reading.

**Priority:** Must Have
**Requirements:** FR3.8
**Dependencies:** US3.3

- **AC3.4.1** Given a submitted month, when the owning Project Manager revises it, then a new draft version is copied from the latest submitted version.
- **AC3.4.2** Given that revision draft, when Management opens the org report, then the report still uses the earlier submitted version until the revision is submitted.
- **AC3.4.3** Given a draft already exists for that project-month, when another revise is attempted, then a second draft is not created.

**INVEST:** Independent revision path.

## FR4. Submission tracker

### US4.1 Track submissions

**As a** Management user, **I want** to see which projects have submitted each month, **so that** I know which forecasts are still missing.

**Priority:** Must Have
**Requirements:** FR4, FR4.1, FR4.2, FR4.3
**Dependencies:** US3.3

- **AC4.1.1** Given Management opens the submission tracker, then each active project shows a status for each month in the forecast window.
- **AC4.1.2** Given a draft-only month, then it counts as not submitted. Given a submitted month with no rows, then it counts as submitted and shows "Submitted · no change".
- **AC4.1.3** Given a Project Manager opens the tracker, then the request is refused with 403.

**INVEST:** Independent tracker view.

## FR5. Org report and CSV

### US5.1 Review the org report

**As a** Management user, **I want** an org-wide report of submitted forecasts, **so that** I can see additions, deletions, and net headcount change.

**Priority:** Must Have
**Requirements:** FR5, FR5.1, FR5.2, FR5.3, FR5.4, FR5.6, NFR1
**Dependencies:** US3.3

- **AC5.1.1** Given submitted and draft forecasts, when Management opens the org report, then only the latest submitted version of each project-month is counted.
- **AC5.1.2** Given the report, when Management switches between Monthly and 3-month consolidated, then the totals, by-role, by-technology, and submitted lines follow that view, and the month-by-month table still shows all three months.
- **AC5.1.3** Given filters for role, technology, and project, when they are combined, then every report figure uses those filters together.
- **AC5.1.4** Given the hire-versus-reskill signal, then it uses Redeploy, Reskill, Hire, and Unclassified, and those four counts add up to the additions for the same period and filters.
- **AC5.1.5** Given no submitted forecast matches the filters, when the report loads, then it says there is no submitted data for that selection.
- **AC5.1.6** Given about 50 projects with 3 months and about 10 forecast rows per month, when the org report is requested, then 95 percent of requests return in under 2 seconds.

**INVEST:** Independent org-report view.

### US5.2 Export the org report

**As a** Management user, **I want** to export the on-screen org report as CSV, **so that** I can share the same figures.

**Priority:** Must Have
**Requirements:** FR5.5
**Dependencies:** US5.1

- **AC5.2.1** Given a filtered org report, when Management exports CSV, then the file uses the same period, filters, and values as the screen.
- **AC5.2.2** Given a text cell that begins with =, +, -, or @, when CSV is exported, then that text cell is escaped. Numeric addition and deletion cells stay numeric. [Q8]
- **AC5.2.3** Given a Project Manager requests the CSV, then the request is refused with 403.
- **AC5.2.4** Given a CSV value containing a comma, quote, or newline, when the CSV is exported and read back, then the value is unchanged.

**INVEST:** Independent export.

## FR6. Skill matcher

### US6.1 See how released people can meet demand

**As a** Management user, **I want** released people paired with demand, **so that** I can see which demand can be met internally.

**Priority:** Must Have
**Requirements:** FR6, FR6.1, FR6.2, FR6.3
**Dependencies:** US5.1

- **AC6.1.1** Given submitted demand and a release of the same role and the same technology, when the matcher runs, then that pair is Redeploy. [Q3]
- **AC6.1.2** Given no same-technology release and a directed adjacency pair, then the pair is Reskill with that pair's effort and difficulty. The seeded pairs are .NET to React (30 days, Medium), .NET to Java (20 days, Low), Manual Testing to Selenium (20 days, Medium), Angular to React (15 days, Low), Java to Python (25 days, Medium), and SQL Server to Power BI (15 days, Low). [Q3]
- **AC6.1.3** Given a release of the same role whose technology pair is not in the adjacency list, then the pair is Unclassified. Given no release of that role, then the demand is Hire. [Q3]
- **AC6.1.4** Given the same submitted input, when the matcher runs twice, then the output is identical. Each released person is used once. [Q3]
- **AC6.1.5** Given a Project Manager requests the matcher, then the request is refused with 403.

**INVEST:** Independent matcher view.

## FR7. AI advisor

### US7.1 Draft and review an advisor recommendation

**As a** Management user, **I want** to ask for an AI draft and accept, edit, or reject it, **so that** a recommendation is used only after I accept it.

**Priority:** Must Have
**Requirements:** FR7, FR7.1, FR7.2, FR7.3, FR7.4, FR7.5, NFR6, NFR8
**Dependencies:** US6.1

- **AC7.1.1** Given Management on the Reskill vs hire advisor, when Management asks for a draft, then Gemini produces a draft labelled "AI-generated · review before use". The page title does not call the advisor a later phase.
- **AC7.1.2** Given a draft, when Management accepts it unedited, then the decision is Accepted. When Management edits it and accepts, then the decision is Accepted with edits. When Management rejects it and confirms, then the decision is Rejected. None of these decisions changes forecast rows.
- **AC7.1.3** Given Gemini cannot produce a draft, when Management asks for a draft, then the system says the advisor draft is unavailable and offers another try, and the skill matcher stays usable.
- **AC7.1.4** Given a user has started 5 advisor runs in 10 minutes, when that user starts another, then the request is refused. [Q8]
- **AC7.1.5** Given an advisor run, edit, or decision, when a System Admin opens the AI log, then the prompt, output, edit, and decision are recorded, and that log cannot be edited. [Q8]
- **AC7.1.6** Given a Project Manager requests an advisor run, then the request is refused with 403.
- **AC7.1.7** Given an advisor run, then the Gemini credential is not written to the audit log, the AI log, or an API response.

**INVEST:** Independent advisor review.

## FR8. Users and personas

### US8.1 Change a user's forecaster persona

**As a** System Admin, **I want** to assign or clear a Project Manager or Management persona, **so that** the right people can use the forecaster.

**Priority:** Must Have
**Requirements:** FR8, FR8.1, FR8.2, FR8.3, FR8.5
**Dependencies:** US1.1

- **AC8.1.1** Given Users & roles, when a System Admin opens it, then each user shows name, email, existing role, forecaster persona, and owned projects.
- **AC8.1.2** Given an employee with no forecaster persona, when the System Admin assigns Project Manager, then the employee role stays employee and the forecaster persona becomes Project Manager.
- **AC8.1.3** Given a Project Manager who still owns projects, when the System Admin tries to clear or change that persona, then the change is refused and the message says the projects must be reassigned first.
- **AC8.1.4** Given a pilot_admin, when the System Admin tries to assign Project Manager or Management, then the assignment is refused and the pilot_admin stays System Admin. [Q6]
- **AC8.1.5** Given a Project Manager or Management user opens Users & roles, then the request is refused with 403.

**INVEST:** Independent persona administration.

### US8.2 Reassign project ownership

**As a** System Admin, **I want** to reassign a project's owner to another Project Manager, **so that** a Project Manager who owns projects can later change persona.

**Priority:** Must Have
**Requirements:** FR8.4
**Dependencies:** US8.1

- **AC8.2.1** Given Phoenix is owned by one Project Manager, when a System Admin reassigns it to another Project Manager from Users & roles, then the new owner sees Phoenix and the previous owner does not.
- **AC8.2.2** Given that reassignment, when the audit log is opened, then an ownership-reassignment entry records who changed it and the before and after owners.
- **AC8.2.3** Given a user who is not a Project Manager is chosen as the new owner, then the reassignment is refused.

**INVEST:** Independent ownership change.

## FR9. Audit log

### US9.1 Review the audit log

**As a** System Admin, **I want** to see who changed a forecast or a persona, **so that** changes can be investigated.

**Priority:** Must Have
**Requirements:** FR9, FR9.1, FR9.2, FR9.3, NFR5
**Dependencies:** US3.1

- **AC9.1.1** Given a forecast row was added, edited, or removed, a note was saved, a month was submitted or revised, a persona was changed, or ownership was reassigned, when the System Admin opens the audit log, then each change has an entry with who, when, the action, and the before and after values.
- **AC9.1.2** Given an audit entry, when anyone tries to update or delete it, then the change is refused.
- **AC9.1.3** Given audit filters for project and date, when they match nothing, then the log says no audit rows match these filters.
- **AC9.1.4** Given a Management user opens the audit log, then the request is refused with 403.
- **AC9.1.5** Given the database cannot store a forecast change, then the previous saved data remains and the user is told the save failed.

**INVEST:** Independent audit view.

## FR10. Existing productivity features

### US10.1 Keep existing productivity features

**As an** employee or manager, **I want** tasks, reminders, digests, summaries, and manager-to-reportee relationships to keep working, **so that** adding the forecaster does not remove the work I already do.

**Priority:** Must Have
**Requirements:** FR10, NFR7, NFR9
**Dependencies:** None

- **AC10.1.1** Given an employee, when that employee opens Tasks, Daily summary, or Weekly summary, then those existing features still work.
- **AC10.1.2** Given a manager linked to a reportee, when that manager views the reportee, then the existing read-only access still works.
- **AC10.1.3** Given the existing productivity test suite, when it is run after the forecaster is added, then it still passes.
- **AC10.1.4** Given the local application, then it still runs with Docker Compose for PostgreSQL and the local development server, and schema changes are applied with Prisma migrations.

**INVEST:** Independent regression of existing features.

## FR11. Loading, empty, and error states

### US11.1 Tell loading, empty, and error apart

**As a** Management user, **I want** loading, empty, and error states to look different, **so that** I know whether data is missing or failed to load.

**Priority:** Must Have
**Requirements:** FR11, FR11.1, FR11.2, FR11.3, FR11.4
**Dependencies:** US5.1

- **AC11.1.1** Given a forecaster list is loading, then loading is shown. Given the load fails, then an error says what failed and offers a retry, and the error is not shown as an empty result.
- **AC11.1.2** Given a session expires during a forecaster flow, when the next request is made, then the user is sent to sign in and previously saved forecast data remains.
- **AC11.1.3** Given skills or notes containing commas, quotes, newlines, or non-ASCII characters, when they are saved and shown, then the stored text is unchanged.

**INVEST:** Independent state handling.

## Won't have

Creating projects in the application, replacing existing employee and manager roles, and a separate forecaster login are Won't Have.
