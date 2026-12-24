# Domain Design: Components

## Upstream Context

This catalogue follows `requirements.md`, `stories.md`, `architecture.md`, `component-inventory.md`, and `team-practices.md`. It also uses the approved refined mockups. The forecaster is built inside the existing Employee Productivity Assistant. Existing productivity components remain. [Q1]

## Component Catalogue

```yaml
components:
  - name: ExistingIdentity
    summary: Existing sign-in, session, and user identity.
    behaviour: >
      Authenticates with the existing login and session. The existing user role
      stays employee, manager, or pilot_admin. A user who is not signed in is
      sent to the existing sign-in page. An unauthenticated forecaster request
      returns 401 and no project or forecast data.
    responsibilities:
      - Sign in with email and password or SSO
      - Hold the existing session
      - Keep the existing user role
    depends_on: []
    dependents:
      - component: ForecasterAccess
        interaction: Reads the signed-in user and existing role
      - component: ExistingProductivity
        interaction: Uses the existing session and user
      - component: ForecasterUI
        interaction: Sends an unsigned-in user to the existing sign-in page
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Stores users
    entities:
      - name: User
        identifier: id
        attributes: [id, email, role]

  - name: ExistingShell
    summary: Shared authenticated frame and navigation.
    behaviour: >
      Keeps the existing top header on every signed-in page. The header shows
      the productivity links the user can already open and the forecaster links
      that user's persona can open. When a forecaster persona is present, the
      header also shows the signed-in user, that persona, and the forecast
      window, including on Tasks, Daily summary, Weekly summary, and Admin.
      Forecaster pages also show the left menu. Existing productivity pages keep
      their current top-header-only layout.
    responsibilities:
      - Render the shared header, brand, and sign-out
      - Show persona-aware navigation supplied by the caller
    depends_on: []
    dependents:
      - component: ForecasterUI
        interaction: Renders forecaster pages inside the shared frame
      - component: ExistingProductivity
        interaction: Renders productivity pages inside the shared frame
    external_dependencies: []
    entities: []

  - name: ExistingProductivity
    summary: Existing tasks, reminders, digests, summaries, and manager-to-reportee access.
    behaviour: >
      Keeps tasks, reminders, digests, daily and weekly summaries, and
      manager-to-reportee relationships working for the users who can use them
      today. Adding the forecaster does not remove those pages or change who can
      use them.
    responsibilities:
      - Keep existing productivity features
    depends_on:
      - component: ExistingIdentity
        interaction: Uses the existing session and user
        style: sync
      - component: ExistingShell
        interaction: Uses the shared frame
        style: sync
    dependents: []
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Stores tasks and reminders
    entities:
      - name: Task
        identifier: id
        attributes: [id, userId, title, dueDate, status]
        references:
          - entity: User
            owned_by: ExistingIdentity
            relationship: each Task belongs to one User

  - name: AuditLog
    summary: Insert-only record of forecaster changes.
    behaviour: >
      Records adding, editing, and removing a forecast row, saving a month note,
      submitting a month, revising a month, changing a persona, and reassigning
      project ownership. Each entry records who, when, the action, the project
      when there is one, the month when there is one, and the before and after
      values. No user and no application action can update or delete an audit
      entry. The audit entry is stored in the same transaction as the change it
      records. The caller authorizes the change before asking AuditLog to append.
    responsibilities:
      - Append audit entries
      - Read the audit trail for an authorized System Admin
    depends_on: []
    dependents:
      - component: ForecasterAccess
        interaction: Appends persona and ownership changes
      - component: ProjectCatalog
        interaction: Appends project-catalog changes when a catalog write occurs
      - component: Forecast
        interaction: Appends forecast row, note, submit, and revise entries
      - component: ForecasterUI
        interaction: Reads the audit trail
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Stores insert-only audit entries
    entities:
      - name: AuditEntry
        identifier: id
        attributes: [id, at, actorUserId, action, projectId, month, line, before, after]
        references:
          - entity: User
            owned_by: ExistingIdentity
            relationship: each AuditEntry names the User who made the change

  - name: ForecasterAccess
    summary: Forecaster persona, project ownership, and access decisions.
    behaviour: >
      Stores an optional Project Manager or Management persona beside the
      existing user role. Every pilot_admin is System Admin and cannot be given
      Project Manager or Management. A Project Manager can view and edit only
      owned projects. Management can view every active project and edit none.
      System Admin can view and edit every project. A Project Manager who still
      owns projects cannot clear or change that persona. Only a System Admin can
      reassign ownership, and only to another Project Manager. A stored persona
      change applies on the affected user's next request. A denied request
      returns 403 and no protected data.
    responsibilities:
      - Decide persona and project access
      - Change a forecaster persona
      - Reassign project ownership
    depends_on:
      - component: ExistingIdentity
        interaction: Reads the signed-in user and existing role
        style: sync
      - component: AuditLog
        interaction: Appends persona and ownership changes
        style: sync
    dependents:
      - component: TechnologyCatalog
        interaction: Checks forecaster access
      - component: ProjectCatalog
        interaction: Checks project access and reads ownership
      - component: Forecast
        interaction: Checks forecast access
      - component: Reporting
        interaction: Checks report and tracker access
      - component: SkillMatcher
        interaction: Checks matcher access
      - component: Advisor
        interaction: Checks advisor access
      - component: ForecasterUI
        interaction: Reads the signed-in persona and landing page
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Stores forecaster personas and project ownership
    entities:
      - name: ForecasterPersona
        identifier: userId
        attributes: [userId, persona, displayName, updatedAt]
        references:
          - entity: User
            owned_by: ExistingIdentity
            relationship: each ForecasterPersona belongs to one User
      - name: ProjectOwnership
        identifier: projectId
        attributes: [projectId, ownerUserId, updatedAt]
        references:
          - entity: User
            owned_by: ExistingIdentity
            relationship: each ProjectOwnership names one owning Project Manager

  - name: TechnologyCatalog
    summary: Seeded technologies, skill suggestions, and directed skill adjacency.
    behaviour: >
      Holds the seeded technologies .NET, Java, Python, Node.js, Angular, React,
      Manual Testing, Selenium, Power BI, SQL Server, Business Analysis, and
      Agile / Scrum. Skill suggestions come from baseline skills and the seeded
      skill list. Directed adjacency pairs are .NET to React (30 days, Medium),
      .NET to Java (20 days, Low), Manual Testing to Selenium (20 days, Medium),
      Angular to React (15 days, Low), Java to Python (25 days, Medium), and
      SQL Server to Power BI (15 days, Low).
    responsibilities:
      - Provide the technology list
      - Provide skill suggestions
      - Provide directed adjacency pairs
    depends_on:
      - component: ForecasterAccess
        interaction: Checks forecaster access
        style: sync
    dependents:
      - component: ProjectCatalog
        interaction: Reads technologies for baseline groups
      - component: Forecast
        interaction: Reads technologies and skill suggestions
      - component: SkillMatcher
        interaction: Reads directed adjacency pairs
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Stores technologies, skill suggestions, and adjacency
    entities:
      - name: Technology
        identifier: id
        attributes: [id, name]
      - name: SkillSuggestion
        identifier: id
        attributes: [id, technologyId, skill]
      - name: SkillAdjacency
        identifier: id
        attributes: [id, fromTechnologyId, toTechnologyId, effortDays, difficulty]

  - name: ProjectCatalog
    summary: Provided projects and their baseline headcount.
    behaviour: >
      Shows projects and baselines that are provided in advance. No user can
      create a project or edit a baseline. The demo seed provides Project
      Phoenix. Seeding again does not duplicate or overwrite existing records.
      Inactive projects are excluded from lists and reports.
    responsibilities:
      - List visible projects
      - Show baseline headcount by role and technology
      - Provide the demo project seed
    depends_on:
      - component: ForecasterAccess
        interaction: Checks project access and reads ownership
        style: sync
      - component: TechnologyCatalog
        interaction: Reads technologies for baseline groups
        style: sync
      - component: AuditLog
        interaction: Appends project-catalog changes when a catalog write occurs
        style: sync
    dependents:
      - component: Forecast
        interaction: Reads a project and its baseline
      - component: Reporting
        interaction: Reads projects for the tracker and org report
      - component: ForecasterUI
        interaction: Shows projects and baselines
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Stores projects and baselines
    entities:
      - name: Project
        identifier: id
        attributes: [id, name, account, active, updatedAt]
        references:
          - entity: ProjectOwnership
            owned_by: ForecasterAccess
            relationship: each Project has one ProjectOwnership
      - name: BaselineGroup
        identifier: id
        attributes: [id, projectId, technologyId, skills, updatedAt]
        references:
          - entity: Technology
            owned_by: TechnologyCatalog
            relationship: each BaselineGroup uses one Technology
      - name: BaselineRoleCount
        identifier: id
        attributes: [id, baselineGroupId, role, headcount]

  - name: Forecast
    summary: Monthly forecast versions, rows, and notes.
    behaviour: >
      Owns each project-month and its versions. The forecast window is the next
      three calendar months after the current month in Asia/Kolkata. A submitted
      version is never changed. Revising copies the latest submitted version
      into one new draft version. A month that leaves the window stays stored
      and viewable and cannot be edited. A release that would make projected
      headcount negative is refused. A stale draft save is refused.
    responsibilities:
      - Add, edit, and remove draft rows
      - Save a month note
      - Submit and revise a month
      - Compute role totals
    depends_on:
      - component: ForecasterAccess
        interaction: Checks forecast access
        style: sync
      - component: ProjectCatalog
        interaction: Reads a project and its baseline
        style: sync
      - component: TechnologyCatalog
        interaction: Reads technologies and skill suggestions
        style: sync
      - component: AuditLog
        interaction: Appends forecast row, note, submit, and revise entries
        style: sync
    dependents:
      - component: Reporting
        interaction: Reads submitted forecast versions
      - component: SkillMatcher
        interaction: Reads submitted forecast rows
      - component: ForecasterUI
        interaction: Shows and edits forecast months
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Stores forecast versions and rows
    entities:
      - name: ForecastVersion
        identifier: id
        attributes: [id, projectId, month, version, status, note, submittedBy, submittedAt, revision]
        references:
          - entity: Project
            owned_by: ProjectCatalog
            relationship: each ForecastVersion belongs to one Project
          - entity: User
            owned_by: ExistingIdentity
            relationship: a submitted ForecastVersion names the User who submitted it
      - name: ForecastRow
        identifier: id
        attributes: [id, forecastVersionId, role, technologyId, skills, change, probability, reason]
        references:
          - entity: Technology
            owned_by: TechnologyCatalog
            relationship: each ForecastRow uses one Technology

  - name: SkillMatcher
    summary: Deterministic pairing of released people with demand.
    behaviour: >
      Uses submitted forecasts only. For each demanded person, prefers a release
      of the same role and the same technology (Redeploy), then a directed
      adjacency pair (Reskill), then any other release of that role
      (Unclassified), otherwise Hire. Each released person is used once.
      Releases from any month in the forecast window can cover demand. Skills do
      not change the pairing. The same input produces the same output.
    responsibilities:
      - Pair demand with releases
      - Label each pair Redeploy, Reskill, Hire, or Unclassified
    depends_on:
      - component: ForecasterAccess
        interaction: Checks matcher access
        style: sync
      - component: Forecast
        interaction: Reads submitted forecast rows
        style: sync
      - component: TechnologyCatalog
        interaction: Reads directed adjacency pairs
        style: sync
    dependents:
      - component: Reporting
        interaction: Uses the matcher result for the hire-versus-reskill signal
      - component: Advisor
        interaction: Uses the matcher result as input to a draft
      - component: ForecasterUI
        interaction: Shows matcher output
    external_dependencies: []
    entities: []

  - name: Reporting
    summary: Submission tracker, org report, and CSV export.
    behaviour: >
      Counts only the latest submitted version of each project-month. Drafts are
      excluded. The hire-versus-reskill signal uses the matcher result computed
      on all submitted rows, then shows the labels for the filtered demand. CSV
      export uses the same period, filters, and values as the screen.
    responsibilities:
      - Build the submission tracker
      - Build the org report
      - Export the org report as CSV
    depends_on:
      - component: ForecasterAccess
        interaction: Checks report and tracker access
        style: sync
      - component: ProjectCatalog
        interaction: Reads projects for the tracker and org report
        style: sync
      - component: Forecast
        interaction: Reads submitted forecast versions
        style: sync
      - component: SkillMatcher
        interaction: Uses the matcher result for the hire-versus-reskill signal
        style: sync
    dependents:
      - component: ForecasterUI
        interaction: Shows the tracker and org report
    external_dependencies: []
    entities: []

  - name: Advisor
    summary: AI draft recommendation and its insert-only AI log.
    behaviour: >
      Asks Gemini for a draft labelled AI-generated. Accepting a draft does not
      change forecast rows. A user can start at most 5 advisor runs in 10
      minutes. If Gemini fails or times out within 30 seconds, the draft is
      unavailable and the matcher stays usable. Advisor runs, edits, and
      decisions are insert-only AI log entries.
    responsibilities:
      - Draft an advisor recommendation
      - Record advisor edits and decisions
      - Read the AI log for a System Admin
    depends_on:
      - component: ForecasterAccess
        interaction: Checks advisor access
        style: sync
      - component: SkillMatcher
        interaction: Uses the matcher result as input to a draft
        style: sync
    dependents:
      - component: ForecasterUI
        interaction: Requests and reviews advisor drafts
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: Stores insert-only AI log entries
      - name: Google Gemini
        kind: third-party-api
        purpose: Drafts an advisor recommendation
    entities:
      - name: AdvisorRun
        identifier: id
        attributes: [id, userId, at, model, prompt, toolCalls, output]
        references:
          - entity: User
            owned_by: ExistingIdentity
            relationship: each AdvisorRun belongs to the User who started it
      - name: AdvisorDecision
        identifier: id
        attributes: [id, advisorRunId, userId, at, decision, editedDraft]
        references:
          - entity: User
            owned_by: ExistingIdentity
            relationship: each AdvisorDecision names the User who decided

  - name: ForecasterUI
    summary: Forecaster screens for projects, forecasts, reports, advisor, users, and audit.
    behaviour: >
      Shows the forecaster screens and sends forecaster actions to the owning
      domain components. It distinguishes loading, empty, and error states.
      Management sees read-only forecasts. Editors can change a draft month.
    responsibilities:
      - Render forecaster screens
      - Present loading, empty, and error states
    depends_on:
      - component: ExistingIdentity
        interaction: Sends an unsigned-in user to the existing sign-in page
        style: sync
      - component: ExistingShell
        interaction: Renders forecaster pages inside the shared frame
        style: sync
      - component: ForecasterAccess
        interaction: Reads the signed-in persona and landing page
        style: sync
      - component: ProjectCatalog
        interaction: Shows projects and baselines
        style: sync
      - component: Forecast
        interaction: Shows and edits forecast months
        style: sync
      - component: Reporting
        interaction: Shows the tracker and org report
        style: sync
      - component: SkillMatcher
        interaction: Shows matcher output
        style: sync
      - component: Advisor
        interaction: Requests and reviews advisor drafts
        style: sync
      - component: AuditLog
        interaction: Reads the audit trail
        style: sync
    dependents: []
    external_dependencies: []
    entities: []
```

## Component Diagram

```mermaid
flowchart LR
  ForecasterUI --> ForecasterAccess
  ForecasterUI --> ProjectCatalog
  ForecasterUI --> Forecast
  ForecasterUI --> Reporting
  ForecasterUI --> SkillMatcher
  ForecasterUI --> Advisor
  ForecasterUI --> AuditLog
  ForecasterUI --> ExistingShell
  ForecasterUI --> ExistingIdentity
  ExistingProductivity --> ExistingIdentity
  ExistingProductivity --> ExistingShell
  Reporting --> ForecasterAccess
  Reporting --> ProjectCatalog
  Reporting --> Forecast
  Reporting --> SkillMatcher
  Advisor --> ForecasterAccess
  Advisor --> SkillMatcher
  SkillMatcher --> ForecasterAccess
  SkillMatcher --> Forecast
  SkillMatcher --> TechnologyCatalog
  Forecast --> ForecasterAccess
  Forecast --> ProjectCatalog
  Forecast --> TechnologyCatalog
  Forecast --> AuditLog
  ProjectCatalog --> ForecasterAccess
  ProjectCatalog --> TechnologyCatalog
  ProjectCatalog --> AuditLog
  TechnologyCatalog --> ForecasterAccess
  ForecasterAccess --> ExistingIdentity
  ForecasterAccess --> AuditLog
```

Text fallback: Forecaster UI calls Access, Projects, Forecast, Reporting, Skill Matcher, Advisor, and Audit. Reporting uses Forecast and Skill Matcher. Advisor uses Skill Matcher. Forecast and Projects use Access. Access uses the existing identity and the audit log.

## Component Summary

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| ExistingIdentity | Existing sign-in, session, and user identity | — | ForecasterAccess, ExistingProductivity, ForecasterUI | User |
| ExistingShell | Shared authenticated frame and navigation | — | ForecasterUI, ExistingProductivity | — |
| ExistingProductivity | Existing productivity features | ExistingIdentity, ExistingShell | — | Task |
| AuditLog | Insert-only forecaster audit | — | ForecasterAccess, ProjectCatalog, Forecast, ForecasterUI | AuditEntry |
| ForecasterAccess | Persona, ownership, and access decisions | ExistingIdentity, AuditLog | TechnologyCatalog, ProjectCatalog, Forecast, Reporting, SkillMatcher, Advisor, ForecasterUI | ForecasterPersona, ProjectOwnership |
| TechnologyCatalog | Technologies, skill suggestions, adjacency | ForecasterAccess | ProjectCatalog, Forecast, SkillMatcher | Technology, SkillSuggestion, SkillAdjacency |
| ProjectCatalog | Provided projects and baselines | ForecasterAccess, TechnologyCatalog, AuditLog | Forecast, Reporting, ForecasterUI | Project, BaselineGroup, BaselineRoleCount |
| Forecast | Monthly forecast versions | ForecasterAccess, ProjectCatalog, TechnologyCatalog, AuditLog | Reporting, SkillMatcher, ForecasterUI | ForecastVersion, ForecastRow |
| SkillMatcher | Deterministic demand pairing | ForecasterAccess, Forecast, TechnologyCatalog | Reporting, Advisor, ForecasterUI | — |
| Reporting | Tracker, org report, CSV | ForecasterAccess, ProjectCatalog, Forecast, SkillMatcher | ForecasterUI | — |
| Advisor | Advisor draft and AI log | ForecasterAccess, SkillMatcher | ForecasterUI | AdvisorRun, AdvisorDecision |
| ForecasterUI | Forecaster screens | ExistingIdentity, ExistingShell, ForecasterAccess, ProjectCatalog, Forecast, Reporting, SkillMatcher, Advisor, AuditLog | — | — |

## Entity Ownership

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| User | ExistingIdentity | id | id, email, role | — |
| Task | ExistingProductivity | id | id, userId, title, dueDate, status | User |
| AuditEntry | AuditLog | id | id, at, actorUserId, action, projectId, month, line, before, after | User |
| ForecasterPersona | ForecasterAccess | userId | userId, persona, displayName, updatedAt | User |
| ProjectOwnership | ForecasterAccess | projectId | projectId, ownerUserId, updatedAt | User |
| Technology | TechnologyCatalog | id | id, name | — |
| SkillSuggestion | TechnologyCatalog | id | id, technologyId, skill | — |
| SkillAdjacency | TechnologyCatalog | id | id, fromTechnologyId, toTechnologyId, effortDays, difficulty | — |
| Project | ProjectCatalog | id | id, name, account, active, updatedAt | ProjectOwnership |
| BaselineGroup | ProjectCatalog | id | id, projectId, technologyId, skills, updatedAt | Technology |
| BaselineRoleCount | ProjectCatalog | id | id, baselineGroupId, role, headcount | — |
| ForecastVersion | Forecast | id | id, projectId, month, version, status, note, submittedBy, submittedAt, revision | Project, User |
| ForecastRow | Forecast | id | id, forecastVersionId, role, technologyId, skills, change, probability, reason | Technology |
| AdvisorRun | Advisor | id | id, userId, at, model, prompt, toolCalls, output | User |
| AdvisorDecision | Advisor | id | id, advisorRunId, userId, at, decision, editedDraft | User |

## External Dependencies

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| ExistingIdentity | PostgreSQL | database | Stores users |
| ExistingProductivity | PostgreSQL | database | Stores tasks and reminders |
| AuditLog | PostgreSQL | database | Stores insert-only audit entries |
| ForecasterAccess | PostgreSQL | database | Stores forecaster personas and project ownership |
| TechnologyCatalog | PostgreSQL | database | Stores technologies, skill suggestions, and adjacency |
| ProjectCatalog | PostgreSQL | database | Stores projects and baselines |
| Forecast | PostgreSQL | database | Stores forecast versions and rows |
| Advisor | PostgreSQL | database | Stores insert-only AI log entries |
| Advisor | Google Gemini | third-party-api | Drafts an advisor recommendation |

## Component-boundary options

- Option A — Separate forecaster building blocks: pros: each concern has one owner; cons: more components to coordinate; reversibility: high.
- Option B — One Forecaster component: pros: fewer boundaries; cons: forecast, reporting, and advisor change together; reversibility: medium.
- Recommendation: Option A because forecast versions, reporting, and the advisor change for different reasons. [Q1]

## Rationale

| Component | Why it is separate |
|---|---|
| ExistingIdentity | Existing sign-in and user identity stay owned by the existing authentication component. |
| ExistingShell | The shared frame is reused rather than replaced. |
| ExistingProductivity | Existing productivity features stay independent. |
| AuditLog | Audit is insert-only and is written with the change it records. |
| ForecasterAccess | Persona and ownership decide access for every forecaster component. |
| TechnologyCatalog | The seeded technology list and adjacency pairs are shared by projects, forecasts, and the matcher. |
| ProjectCatalog | Projects and baselines are provided in advance and are read by forecasts and reports. |
| Forecast | Forecast versions have their own lifecycle of draft, submit, and revise. |
| SkillMatcher | Matching is deterministic and is shared by reporting and the advisor. |
| Reporting | The tracker and org report are read models over submitted forecasts. |
| Advisor | The advisor is an AI draft with its own AI log. |
| ForecasterUI | Screens are separate from the domain rules. |

Alternatives Rejected: One Forecaster component, and adding forecaster logic to existing task and summary components.

## Settled interaction details

These details settle the open Refined Mockups findings. [Q7]

- After an edit, Accept is unavailable and only Accept with edits can accept the draft. Summary, recommendations, and training outline are all editable.
- A new draft run may start after a decision or while a draft is pending. The earlier run stays in the AI log.
- An edited draft with an email address or a run of 10 digits is refused.
- Escape and Cancel on an unsaved row dialog warn before discarding.
- Reload latest draft keeps the unsaved note and open row form visible so they can be reapplied.
- CSV exports every on-screen report section with the filtered values on screen, and stays available when there is no submitted data.
- After includes only earlier submitted months inside the forecast window.
- Each tracker month status opens that month.
- A persona choice is saved with a separate Save persona action.
- The Reassign dialog is the confirmation, and it is unavailable when no other Project Manager exists.
- Reopening a month that already has a revision draft opens that draft.
- The AI log shows the recorded edit and can open the full prompt and output.
- The advisor limit remains 5 runs in 10 minutes.
- Used on this project limits technology choices to the project's baseline technologies.
- A new row has no default probability.
- Month-status chips show an icon beside the status text.
- Clear filters restores Monthly view, the first month, and All.
- The existing top header on productivity pages shows the signed-in user, forecaster persona, and forecast window.
- Every editable role tile offers Add row.

## Assumptions & Open Questions

None.
