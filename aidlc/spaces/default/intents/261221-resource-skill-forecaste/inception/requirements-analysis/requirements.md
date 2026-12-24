# Requirements

## Intent analysis

The organisation needs one place where Project Managers record monthly headcount changes by technology and role, and where Management can see an org-wide view. This work integrates the Resource & Skill Forecaster into the existing Employee Productivity Assistant. [desc]

The intent is that Project Managers forecast monthly headcount changes, Management reviews an org-wide report, and a System Admin manages personas and the audit log. The existing tasks, reminders, digests, summaries, and manager-to-reportee relationships stay available. [desc]

These requirements follow `intent-statement.md`, `scope-document.md`, `business-overview.md`, `architecture.md`, `code-structure.md`, and `team-practices.md`. They also follow the approved initiative brief and the behavior of the Project Forecaster folder.

The earlier success criterion that Project Managers can create projects is superseded. Projects and their baselines are provided in advance, and users view them without creating projects, as `scope-document.md` records.

Every forecaster capability in the approved scope is must-have, including the skill matcher and the AI advisor. The advisor is part of this first version and is not labelled as a later phase.

The carried rough-mockup findings are settled here:
- The advisor title does not say "later phase".
- The System Admin can reassign project ownership. [Q2]
- The matcher labels are Redeploy, Reskill, Hire, and Unclassified on the org report and the advisor.
- The personal-data rule applies to the month note, the skills field, and the editable advisor draft. [Q5]
- A role tile's After figure is the baseline plus earlier submitted months in the window plus this month's change, and the tile says that earlier months are included.

## Functional requirements

### FR1. Sign-in, personas, and navigation

The system shall let people use the forecaster through the existing Employee Productivity Assistant sign-in and session. [desc]

#### FR1.1 Existing sign-in
The system shall authenticate forecaster users with the existing Employee Productivity Assistant login and session. A user who is not signed in and opens a forecaster page shall be sent to the existing sign-in page. An unauthenticated forecaster API request shall return 401 and no project or forecast data. After sign-in, a requested internal forecaster path is opened only when that user is allowed to open it. An external return address is ignored.

#### FR1.2 Forecaster persona beside the existing role
The system shall keep each user's existing employee, manager, or pilot_admin role and store an optional forecaster persona beside it. The optional persona is Project Manager or Management. A user with no forecaster persona keeps only the existing productivity features. Every pilot_admin is the forecaster System Admin. [Q1]

#### FR1.3 Landing page
After a successful sign-in with no allowed internal return path, a Project Manager lands on Projects, Management lands on Org report, and a System Admin lands on Users & roles. A signed-in user with no forecaster persona lands on Tasks.

#### FR1.4 Persona menus
The shared menu shall show the existing productivity links the user can already open, together with the forecaster links that user's persona can open.
- Project Manager: Projects.
- Management: Projects, Submission tracker, Org report, and Reskill vs hire advisor.
- System Admin: Projects, Submission tracker, Org report, Reskill vs hire advisor, Users & roles, and Audit & AI log.
- A user with no forecaster persona sees no forecaster links.

The top bar shows the signed-in user, the forecaster persona when one is present, and the forecast window.

#### FR1.5 Server-enforced access
The system shall enforce persona and project access on the server for every forecaster read and write, including list, detail, export, and a typed URL. A denied request returns 403 and no protected data. The page shows an access-denied message that names the persona and the page, and offers a way back to that user's home page.

#### FR1.6 Persona change takes effect on the next request
A stored persona change shall apply on the affected user's next request, without requiring that user to sign in again.

### FR2. Projects and baseline

The system shall show projects and their baseline headcount. Projects and baselines are provided in advance. [desc]

#### FR2.1 Projects list
The Projects list shall show each visible project's name, account, owning Project Manager, baseline headcount for Tech Lead, Developer, QA, Business Analyst, and Scrum Master / PM, technologies, and the status of each month in the forecast window. Month status is shown with text as well as an icon: submitted, draft only, or not started. A project with no technologies shows "Not set". Opening a project shows its baseline.

#### FR2.2 Project visibility
A Project Manager shall see and open only projects they own. Management and System Admin shall see every active project. A Project Manager who requests another Project Manager's project, including by a direct URL, receives 403 and no project data. Inactive projects are excluded from lists and reports.

#### FR2.3 Baseline by role
The project page shall show baseline headcount for all five roles. Each role total is the sum of that role's baseline counts across the project's technology groups. A role with no people shows 0.

#### FR2.4 Baseline by technology and skills
The project page shall show each baseline technology group with its skills and its headcount for each role. A group with no skills shows "No skills specified". A project with no baseline groups shows 0 for every role and says the baseline is not set. Every displayed baseline has a last-updated time.

#### FR2.5 Provided projects
The system shall provide projects and baselines in advance. No user can create a project in the application. The demo seed includes Project Phoenix for account Enterprise Platform. Its baseline is Java: 1 Tech Lead and 2 Developers; React: 3 Developers; .NET: 1 Tech Lead and 4 Developers; QA: 1 QA; Python: 3 Developers. [Q3]

#### FR2.6 Demo seed
The demo seed shall include a Project Manager who owns Phoenix, a Project Manager who owns no project, a Management user, and a System Admin. The first month of the forecast window is submitted with +1 Java Developer, +1 React Developer, +1 QA, and −1 .NET Developer. The other two months are not started. Seeding again shall not duplicate those records or overwrite changes already made. Existing productivity demo accounts remain. [Q3]

#### FR2.7 Empty projects list
When a Project Manager owns no project, the Projects list shall say that the user owns no projects. This empty state is distinct from a failed load.

### FR3. Monthly forecast

The system shall let an authorized editor record monthly headcount changes for a project. [desc]

#### FR3.1 Forecast window
The forecast window shall be the next three calendar months after the current month, using Asia/Kolkata. A write for a month outside that window is rejected and stores nothing. Each project-month has its own status. [Q3]

#### FR3.2 Forecast rows
An editor shall add one or more rows to a draft month. Each row has a role, a technology, skills, a non-zero whole-number change, a probability from 0 to 100 inclusive, and a reason of New project or Existing account. The roles are Tech Lead, Developer, QA, Business Analyst, and Scrum Master / PM. Technology is chosen from the project's baseline or from the technology list. Free-text technology is rejected. Invalid rows are rejected with a message that names the field, and nothing from that save is stored.

#### FR3.3 Edit and remove draft rows
An editor shall edit or remove a draft row. The same row rules apply on edit. Removing a row asks for confirmation that names the row.

#### FR3.4 Month note
An editor shall save an optional month note of at most 280 characters. A note longer than 280 characters is rejected, and the message says the limit. A submitted month's note cannot be edited.

#### FR3.5 Role totals
Each role tile shall show Current, this month's change, and After. Current is the baseline headcount for that role. After equals Current plus the net change of the latest submitted version of each earlier month in the window plus this month's change. The tile states that After includes earlier submitted months. Example: Current 6, earlier submitted months +2, this month's change +2, After 10.

#### FR3.6 No negative projected headcount
The system shall reject a release that would make the projected headcount for that role and technology negative. The message names the row that caused it, and the row is not stored. [Q4]

#### FR3.7 Submit a month
An editor shall submit a draft month. Submit locks that version and records the submitter and the time. A month with no rows can be submitted and is recorded as submitted with no change. A submitted version cannot be edited. Submitting the same draft twice does not create a second submitted version.

#### FR3.8 Revise a submitted month
An editor shall revise a submitted month. Revise creates a new draft version copied from the latest submitted version. The earlier submitted version stays unchanged. The org report keeps using the latest submitted version until the revision is submitted. At most one draft exists for a project-month.

#### FR3.9 Who can edit a forecast
The owning Project Manager and a System Admin can add, edit, remove, save, submit, and revise a forecast. Management can view every project's forecast and cannot change it. A Management write is rejected with 403.

#### FR3.10 Concurrent draft edits
When a save is based on an older copy of a draft, the system shall refuse that save, say that the draft changed, and keep the already saved draft. [Q8]

#### FR3.11 Unsaved forecast input
When an editor leaves a forecast month with unsaved input, the system shall warn before discarding that input. Invalid input keeps what the user typed.

#### FR3.12 Personal data in free text
The system shall reject an email address or a phone-number pattern in the month note, the skills field, and the editable advisor draft. Each of those fields shows a hint that personal data must not be entered. The server enforces the same rule and stores nothing when the text is rejected. [Q5]

### FR4. Submission tracker

The system shall show Management and System Admin the submission status of each active project for each month in the forecast window. [desc]

#### FR4.1 Tracker status
Each project-month cell shows one of: Submitted with its version, Submitted · no change, Draft only, or Not started. Draft only and Not started count as not submitted. A submitted month with no rows counts as submitted.

#### FR4.2 Tracker summary
For each month, the tracker shows how many active projects have not yet submitted that month, out of all active projects.

#### FR4.3 Tracker access
Only Management and System Admin can open the tracker. A Project Manager who opens it receives 403. View opens the project's forecast read-only for Management.

### FR5. Org report and CSV

The system shall give Management and System Admin an org-wide report of submitted forecasts. [desc]

#### FR5.1 Report source
The org report shall count only the latest submitted version of each project-month. Drafts are excluded. Additions are the sum of positive changes. Deletions are the sum of negative changes. Net equals additions plus deletions.

#### FR5.2 Report views and filters
The report shall offer Monthly and 3-month consolidated views, and filters for month, role, technology, and project. Filters combine. In Monthly view, the totals, by-role, by-technology, and submitted lines use the selected month. In 3-month view, they use all three months. The month-by-month table always shows all three months and a 3-month total.

#### FR5.3 Report contents
The report shall show additions, deletions, net, the hire-versus-reskill signal, totals by role, totals by technology and skills, and the submitted lines. The by-role table lists all five roles, and its total equals the overall additions, deletions, and net. Submitted lines, when summed, equal those totals.

#### FR5.4 Hire-versus-reskill signal
The hire-versus-reskill signal shall use the matcher labels Redeploy, Reskill, Hire, and Unclassified. Redeploy plus Reskill plus Hire plus Unclassified equals the additions for the same period and filters. The signal does not use the label Review.

#### FR5.5 CSV export
Management and System Admin shall export the on-screen report as CSV. The CSV uses the same period and filters and the same values as the screen. A cell that begins with =, +, -, or @ is escaped so a spreadsheet does not treat it as a formula. A user who cannot open the report cannot export it.

#### FR5.6 Empty report
When no submitted forecast matches the filters, the report says there is no submitted data for that selection. This is distinct from a failed load.

### FR6. Skill matcher

The system shall pair released people with demand using submitted forecasts only. [desc]

#### FR6.1 Matcher labels
Demand is a positive change. Supply is a negative change of the same role. The same technology is Redeploy. A technology pair in the skill-adjacency list is Reskill, with that pair's effort and difficulty. A pair not in that list is Unclassified. No supply of that role is Hire. The same input produces the same output.

#### FR6.2 Matcher output
The advisor screen shows each demand with the skills needed, quantity, source, decision, effort, and difficulty. When every released person is allocated, the screen says so. Unallocated releases are shown as leftover releases.

#### FR6.3 Matcher access
Only Management and System Admin can run or view the matcher.

### FR7. AI advisor

The system shall let Management and System Admin ask for an AI draft of a reskill-versus-hire recommendation. [desc]

#### FR7.1 Draft recommendation
The advisor uses the Gemini integration already configured in this project. The draft is labelled "AI-generated · review before use". The advisor page title does not call the advisor a later phase.

#### FR7.2 Review the draft
Management and System Admin can edit, accept, or reject the draft. Accepting an unedited draft records Accepted. Accepting an edited draft records Accepted with edits. Rejecting asks for confirmation and records Rejected. A pending or rejected draft is not treated as an accepted recommendation. Accepting a draft does not change forecast rows.

#### FR7.3 Advisor unavailable
When Gemini cannot produce a draft, the system says the advisor draft is unavailable and offers another try. The skill matcher stays usable, and no forecast data changes. [Q6]

#### FR7.4 Advisor output checks
The system shall reject advisor output that does not match the expected structure of summary, recommendations, and training outline, and shall not show that output as a recommendation. Advisor output is shown as text. Instructions found inside skills or notes do not change the advisor's instructions or permissions. The prompt sent to Gemini contains aggregated counts, roles, technologies, and skills, and no names or emails.

#### FR7.5 Advisor log
Every advisor run stores the prompt, tool calls, output, model, user, and time. Edits and the decision are linked to that run. Only a System Admin can view this log.

### FR8. Users and personas

The system shall let a System Admin manage forecaster personas. [desc]

#### FR8.1 Users list
Users & roles lists users with name, email, existing role, forecaster persona, and owned projects. Only a System Admin can open it.

#### FR8.2 Change persona
A System Admin can assign or clear a Project Manager or Management persona. Changing a forecaster persona does not change the user's existing employee, manager, or pilot_admin role. [Q1]

#### FR8.3 Owned projects block a persona change
A Project Manager who still owns projects cannot have that forecaster persona cleared or changed. The system refuses the change and says the projects must be reassigned first. [Q2]

#### FR8.4 Reassign ownership
A System Admin can reassign a project's owner to another Project Manager from Users & roles. The reassignment is written to the audit log. After reassignment, the new owner sees the project and the previous owner does not. [Q2]

#### FR8.5 System Admin persona
A System Admin cannot remove their own System Admin access from Users & roles. Persona management does not turn a non-admin into pilot_admin and does not remove pilot_admin. [Q1]

### FR9. Audit log

The system shall record every forecaster change in an audit log that cannot be edited. [desc]

#### FR9.1 Audited changes
The audit log records adding, editing, and removing a forecast row, saving a month note, submitting a month, revising a month, changing a persona, and reassigning project ownership. Each entry records who, when, the action, the project when there is one, the month when there is one, and the before and after values. [Q2]

#### FR9.2 Audit is insert-only
No user and no application action can update or delete an audit entry. The audit entry is stored in the same transaction as the change it records.

#### FR9.3 Audit view
A System Admin can view the audit trail and filter it by project and date. Entries are newest first. An empty result says no audit rows match these filters.

### FR10. Existing productivity features

The system shall keep tasks, reminders, digests, daily and weekly summaries, and manager-to-reportee relationships working for the users who can use them today. Adding the forecaster does not remove those pages or change who can use them.

### FR11. Loading, empty, and error states

#### FR11.1 Distinct states
Each forecaster list and report shall distinguish loading, empty, and error. An error says what failed and offers a retry. A failed load is not shown as an empty result.

#### FR11.2 Session expiry
When the session expires during a forecaster flow, the next request returns 401 and the user is sent to sign in. Previously saved forecast data remains.

#### FR11.3 Stored text
Skills and notes containing commas, quotes, newlines, or non-ASCII characters are stored and shown unchanged. Markup in those fields is displayed as text.

#### FR11.4 CSV quoting
Commas, quotes, and newlines inside CSV values are quoted so the exported file can be read back as the same values.

## Non-functional requirements

### NFR1. Report response time
The org report shall return in under 2 seconds for 95 percent of requests when about 50 projects each have 3 months and about 10 forecast rows per month. [Q7]

### NFR2. Authorization on the server
Every forecaster API request shall check the caller's persona and, where the request names a project, that caller's right to that project. A denied request returns no protected data.

### NFR3. Accessibility
Forecaster screens shall meet WCAG 2.1 AA. Every forecaster action is available by keyboard. Status is not conveyed by color alone.

### NFR4. Desktop browsers
Forecaster screens shall be usable in current desktop versions of Chrome, Edge, Firefox, and Safari.

### NFR5. Data integrity
A forecast change and its audit entry shall succeed or fail together. If the database cannot store the change, the previous saved data remains and the user is told the save failed.

### NFR6. Advisor availability
When Gemini fails or times out, the advisor reports that the draft is unavailable within 30 seconds, and the matcher remains usable. [Q6]

### NFR7. Existing features remain
The existing productivity test suite shall still pass after the forecaster is added.

### NFR8. Secrets
Gemini credentials shall not be written to the audit log, the AI log, or API responses.

### NFR9. Local delivery
The application shall continue to run locally with Docker Compose for PostgreSQL and the local development server. Schema changes are applied with Prisma migrations.

## Constraints

- The forecaster is built inside the existing Next.js, React, TypeScript, Prisma, and PostgreSQL application.
- Existing login and session are reused. There is no separate forecaster login.
- Existing employee, manager, and pilot_admin roles stay.
- Delivery is manual and local.
- The advisor uses Gemini.

## Assumptions

- Probability is stored and displayed. It does not weight additions, deletions, or net.
- Accepting an advisor draft records the decision and does not change forecast rows.
- An empty skills value is allowed. Skills text is trimmed, duplicate skills are removed, and skills text is at most 500 characters.
- The advisor times out after 30 seconds.
- A user can start at most 10 advisor runs in one hour.
- Audit and AI log entries are kept for the life of the local database.
- The existing session lifetime continues to apply.

## Out of scope

- Creating projects in the application.
- Replacing existing employee and manager roles with forecaster personas.
- A separate forecaster login.
- Editing baseline headcount in the application.
- A new CI/CD pipeline for this feature.
- Mobile-specific forecaster layouts.

## Open questions

None.
