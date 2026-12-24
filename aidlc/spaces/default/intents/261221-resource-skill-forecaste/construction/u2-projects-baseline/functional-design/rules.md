# Business Rules — u2-projects-baseline

**Unit:** U2 `u2-projects-baseline`
**Upstream:** US2.1, US2.2, US11.1; FR2, FR11.

```yaml
rules:
  - id: BR2.1
    statement: Projects shows each visible active project with its name, account, owner, baseline headcount, technologies, and month status.
    category: policy
    applies_to: Projects
    trigger: A Project Manager, Management user, or System Admin opens Projects.
    logic: >
      IF the caller is a Project Manager THEN show only active projects that caller owns.
      IF the caller is Management or System Admin THEN show every active project.
      Each project shows its name, account, owning Project Manager, baseline headcount for Tech Lead, Developer, QA, Business Analyst, and Scrum Master / PM, technologies, and the status of each month in the forecast window.
      A role total is the sum of that role's baseline counts. A project with no technologies shows "Not set".
      Month status is shown with text and an icon: submitted, draft only, or not started.
      Projects and baseline asks the month-status contribution for the visible project identifiers and the three forecast-window months.
      Each returned month supplies status, submitted version, whether a draft exists, whether the submitted month is no change, and the month's net change.
      Projects shows "Submitted v{n}", or "Submitted · no change" when that submitted month is no change, or "Draft only", or "Not started".
      Project baseline shows the same status and the month's net change.
      IF the contribution is present and omits net change THEN the chip still shows the status and does not invent a change figure.
      Opening a project shows its baseline.
    violation_behaviour: A project the caller cannot see is omitted. Inactive projects are omitted.
    source: FR2.1 / FR2.2 / AC2.1.1
  - id: BR2.2
    statement: A Project Manager who owns no project sees an empty list, not an error.
    category: policy
    applies_to: Projects
    trigger: A Project Manager who owns no project opens Projects.
    logic: >
      IF the caller is a Project Manager and owns no active project THEN the list says the user owns no projects.
      IF Management or System Admin has no active project THEN the list says no active projects are available.
      This empty state is distinct from a failed load.
    violation_behaviour: A failed load is not shown as an empty list.
    source: FR2.7 / AC2.1.2
  - id: BR2.3
    statement: A Project Manager cannot open another Project Manager's project.
    category: authorization
    applies_to: Project baseline
    trigger: A Project Manager requests a project that caller does not own.
    logic: >
      IF a Project Manager opens another Project Manager's project, including by a direct URL THEN refuse with 403 and return no project data.
      IF the project is unknown or inactive THEN return not found and no project data.
      IF the caller has no forecaster persona THEN refuse.
    violation_behaviour: No project name, baseline, or owner is returned.
    source: FR2.2 / AC2.1.3
  - id: BR2.4
    statement: The project baseline shows all five roles and each technology group's skills and headcount.
    category: calculation
    applies_to: Project baseline
    trigger: An authorized user opens a project baseline.
    logic: >
      Show baseline headcount for all five roles. Each role total is the sum of that role's baseline counts across the project's technology groups.
      A role with no people shows 0.
      Each technology group shows its skills and its headcount for each role.
      IF a group has no skills THEN that group says "No skills specified".
      IF a project has no baseline groups THEN every role shows 0 and the page says the baseline is not set.
      Every displayed baseline shows its last-updated time.
      Baseline headcount cannot be edited.
    violation_behaviour: A missing role is not omitted. A missing skill list is not shown as a blank group.
    source: FR2.3 / FR2.4 / AC2.1.4 / AC2.1.5
  - id: BR2.5
    statement: A month that has a submitted version stays Submitted while a later revision draft exists.
    category: policy
    applies_to: Projects and Project baseline
    trigger: Month status is shown for a month that has a submitted version and a later revision draft.
    logic: >
      IF a month already has a submitted version and a later revision draft THEN the status stays Submitted with that submitted version.
      The status contribution comes from monthly forecasting.
      IF that contribution is absent THEN each forecast-window month is shown as Not started, no earlier month is shown, and the page still loads.
      For Project baseline, the same contribution also returns every stored month for that project, including months outside the requested window.
      Projects and baseline shows a returned month outside the forecast window under Earlier months only when that month is not Not started.
      Those earlier months are view-only. The forecast action does not open an earlier month.
    violation_behaviour: A revision draft does not change a submitted month back to Draft only.
    source: AC2.1.6 / FR2.1
  - id: BR2.6
    statement: The demo seed provides Project Phoenix and its baseline.
    category: constraint
    applies_to: Project and BaselineGroup
    trigger: The demo seed runs.
    logic: >
      IF the demo seed runs THEN create the seeded technologies, skill suggestions, and adjacency pairs, Project Phoenix for account Enterprise Platform, and its baseline:
      Java 1 Tech Lead and 2 Developers; React 3 Developers; .NET 1 Tech Lead and 4 Developers; Manual Testing 1 QA; Python 3 Developers.
      Projects and baseline then asks access to create Phoenix ownership for the Project Manager who owns Phoenix.
      Monthly forecasting then adds the first-month submission.
      No user can create a project or edit a baseline. There is no create-project action.
    violation_behaviour: The seed does not create a second Phoenix project.
    source: FR2.5 / AC2.2.1 / AC2.2.4
  - id: BR2.7
    statement: After the demo seed, the first forecast month is submitted and the other two months are not started.
    category: policy
    applies_to: Demo seed
    trigger: The coordinated demo seed finishes and monthly forecasting has contributed.
    logic: >
      IF the demo seed has run and the forecast contribution is present THEN the first month of the forecast window is submitted with +1 Java Developer, +1 React Developer, +1 QA on Manual Testing, and −1 .NET Developer, and the other two months are not started.
      Projects and baseline does not write that submission.
    violation_behaviour: Projects and baseline does not mark a month submitted on its own.
    source: FR2.6 / AC2.2.2
  - id: BR2.8
    statement: Reseeding does not duplicate or overwrite existing project records.
    category: constraint
    applies_to: Demo seed
    trigger: The demo seed runs again after users have changed demo data.
    logic: >
      IF a seeded technology, project, baseline group, or role count already exists THEN leave it unchanged.
      Do not duplicate those records.
      Do not move the demo submission onto the new first month.
    violation_behaviour: An existing baseline or submission is not overwritten.
    source: FR2.6 / AC2.2.3
  - id: BR2.9
    statement: Loading, empty, and error states are distinct, and a failed load offers retry.
    category: policy
    applies_to: Projects and Project baseline
    trigger: A projects list or baseline is loading, empty, or fails.
    logic: >
      IF a forecaster list is loading THEN show loading.
      IF the load fails THEN say what failed and offer Retry. Do not show the error as an empty result.
      IF the session expires during a forecaster flow THEN the next request sends the user to sign in, and previously saved forecast data remains.
    violation_behaviour: A failed load is not shown as "no projects".
    source: FR11 / AC11.1.1 / AC11.1.2
  - id: BR2.10
    statement: Baseline skill text is shown unchanged.
    category: constraint
    applies_to: BaselineGroup skills
    trigger: A baseline is shown.
    logic: >
      IF skills contain commas, quotes, newlines, or non-ASCII characters THEN the stored text is shown unchanged.
      Projects and baseline does not save skills or notes.
    violation_behaviour: Skill text is not rewritten for display.
    source: AC11.1.3
  - id: BR2.11
    statement: The owning Project Manager is named by the stored display name or the email local part.
    category: policy
    applies_to: Project owner
    trigger: A project owner is shown.
    logic: >
      IF the owner has a stored display name THEN use it.
      ELSE use the part of the email before @.
    violation_behaviour: The owner is still named.
    source: FR2.1 / AC2.1.1
  - id: BR2.12
    statement: The technology list is readable only by a caller who may view the related project.
    category: authorization
    applies_to: Technology catalog
    trigger: A caller asks for technologies.
    logic: >
      IF there is no valid session THEN refuse.
      IF the caller has no forecaster persona THEN refuse.
      IF a project is named THEN the caller must be allowed to view that project, and the choices used on that project are that project's baseline technologies.
      Skill suggestions for a technology are that technology's baseline skills and its seeded skill list.
    violation_behaviour: No technology or skill suggestion is returned to a refused caller.
    source: FR2.5 / FR3.2
  - id: BR2.13
    statement: Projects and baseline writes no audit entry.
    category: constraint
    applies_to: ProjectCatalog
    trigger: A project or baseline is read, or the demo seed creates catalog records.
    logic: >
      IF a project catalog read or the catalog part of the demo seed runs THEN do not write the audit log.
      The first ownership audit entry is written by access when ownership is created.
    violation_behaviour: A catalog read does not append an audit entry.
    source: FR2.5
```

## Rules summary

| ID | Rule |
|---|---|
| BR2.1 | Projects shows each visible active project and its month status. |
| BR2.2 | An empty projects list is distinct from a failed load. |
| BR2.3 | Another Project Manager's project is refused with no project data. |
| BR2.4 | The baseline shows all five roles and each technology group. |
| BR2.5 | A submitted month stays Submitted while a revision draft exists. |
| BR2.6 | The demo seed provides Phoenix and its baseline. |
| BR2.7 | The coordinated seed leaves the first month submitted. |
| BR2.8 | Reseeding does not duplicate or overwrite existing records. |
| BR2.9 | Loading, empty, error, and an expired session are distinct. |
| BR2.10 | Baseline skill text is shown unchanged. |
| BR2.11 | The owner is named by display name or email local part. |
| BR2.12 | The technology list is authorized before it is returned. |
| BR2.13 | Projects and baseline writes no audit entry. |

## Assumptions & Open Questions

None.
