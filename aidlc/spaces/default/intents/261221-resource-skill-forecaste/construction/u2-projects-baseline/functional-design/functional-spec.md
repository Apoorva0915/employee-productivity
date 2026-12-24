# Functional Spec — u2-projects-baseline

**Unit:** U2 `u2-projects-baseline`
**Upstream:** `unit-of-work.md`, `stories.md` (US2.1, US2.2, US11.1), `requirements.md`, `components.md`, `contract-summary.md`.

## Scope

This unit delivers Projects and Project baseline, the seeded technology catalog, and the project part of the demo seed. Projects and baselines are provided in advance. No user creates a project or edits a baseline.

Stories: US2.1, US2.2, US11.1.

## Assumptions (settled for this Unit)

- Month status comes from the month-status contribution owned by this unit and registered by monthly forecasting. The contribution is asked for the visible project identifiers and the three forecast-window months. Each returned month supplies status, submitted version, whether a draft exists, whether the submitted month is no change, and the month's net change. For one project baseline, the same contribution also returns every stored month for that project, including months outside the requested window. When the contribution is absent, each forecast-window month is Not started, no earlier month is shown, and the page still loads. When net change is omitted, the chip still shows the status and does not invent a change figure. [Q1]
- This unit creates the technology catalog, Project Phoenix, and its baseline, and asks access to create Phoenix ownership. Monthly forecasting adds the first-month submission. Reseeding does not duplicate or overwrite existing records. [Q2]
- The owner is named by the stored display name, otherwise by the part of the email before @. [Q3]
- Another Project Manager's project returns 403 and no project data. An unknown or inactive project returns not found. [Q4]

## Derived entity view

```mermaid
erDiagram
  Project ||--o{ BaselineGroup : has
  Technology ||--o{ BaselineGroup : used_by
  BaselineGroup ||--|{ BaselineRoleCount : counts
  Technology ||--o{ SkillSuggestion : suggests
  Technology ||--o{ SkillAdjacency : from
  Project ||--|| ProjectOwnership : owned
```

Text fallback: a Project has baseline groups. Each group uses one Technology and stores role counts. A Technology has skill suggestions and may be the start of a directed adjacency. Each Project has one ProjectOwnership.

## Workflows

### List projects

1. The signed-in user opens Projects.
2. Access authorizes the page. A user with no forecaster persona is sent to Access denied.
3. A Project Manager sees only owned active projects. Management and System Admin see every active project.
4. Each row shows name, account, owner, the five role totals, technologies or "Not set", and each forecast-window month's status. A submitted month shows "Submitted v{n}", or "Submitted · no change" when that submitted month is no change. A draft with no submitted version shows "Draft only".
5. A Project Manager sees "Only projects you own. Open one to see its baseline and add monthly forecasts."
6. Management sees "Every active project. This list is read-only."
7. System Admin sees "Every active project. Open one to see its baseline and forecasts."
8. There is no create-project action.
9. Opening a project shows its baseline.

### Show a project baseline

1. The user opens a project.
2. Access authorizes that project before any project data is returned.
3. The page shows the project name, account, owner, and whether the caller can edit forecasts. Management is read-only. The owning Project Manager and System Admin can edit forecasts. Nobody edits the baseline.
4. Role tiles show Tech Lead, Developer, QA, Business Analyst, and Scrum Master / PM. A role with no people shows 0.
5. Each technology group shows its skills and headcount by role. A group with no skills says "No skills specified".
6. If the project has no baseline groups, every role shows 0 and the page says the baseline is not set.
7. The baseline shows its last-updated time.
8. Forecast-window months show status and net change. A submitted month stays Submitted with its submitted version while a revision draft exists.
9. The month-status contribution is asked for this project and the three window months, and it also returns every stored month for the project. A returned month outside the window appears under Earlier months only when it is not Not started. Those months are view-only. The forecast action does not open an earlier month.
10. The forecast action opens the first window month that is not submitted. If every window month is submitted, it opens the last month of the window.

### Read technologies

1. A caller who may use the forecaster asks for technologies.
2. When a project is named, the route asks the registered activity provider. An inactive or unknown project returns 404 and no technology payload for every persona, including System Admin. After that check, the caller must be allowed to view that project.
3. The result is the seeded technology list and each technology's skill suggestions. A named project limits "Used on this project" to that project's baseline technologies.

### Demo seed

1. Access coordinates the demo seed.
2. Access seeds the Project Manager who owns Phoenix, the Project Manager who owns no project, the Management user, and the System Admin.
3. Projects and baseline registers its seed contribution. When that contribution runs, it creates the seeded technologies, skill suggestions, and directed adjacency pairs, then Project Phoenix and its baseline, then asks access to create Phoenix ownership.
4. Monthly forecasting then adds the first-month submission: +1 Java Developer, +1 React Developer, +1 QA on Manual Testing, and −1 .NET Developer. The other two window months are not started.
5. A later seed leaves existing records unchanged and does not move the demo submission.

## State transitions

| Entity | From | To | Trigger |
|---|---|---|---|
| Project | absent | active Phoenix | Demo seed creates the provided project |
| BaselineGroup | absent | seeded Phoenix groups | Demo seed creates the baseline |
| Project | active | inactive | Provided outside the application; lists then exclude it |
| Month status | Not started | Draft only or Submitted | Supplied by monthly forecasting; this unit only displays it |

Projects and baseline has no user-driven state change. There is no create, edit, or delete transition for a project or a baseline.

## Derived rules summary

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

## Screen states

| Screen | Loading | Empty | Error |
|---|---|---|---|
| Projects | "Loading projects…" | Project Manager: the user owns no projects. Management or System Admin: no active projects are available. | "Projects could not be loaded." and Retry |
| Project baseline | "Loading baseline…" | "The baseline is not set." with every role at 0 | "This project's baseline could not be loaded." and Retry |

## API surface (behavioural)

- `GET /api/forecaster/projects` returns the active projects the caller may view. Each month entry includes the month, status, submitted version, whether a draft exists, whether the submitted month is no change, and the month's net change. Missing session returns 401. A caller with no forecaster persona returns 403. A database failure returns 503 and no project data.
- `GET /api/forecaster/projects/{projectId}` returns one project and its baseline, the same month entries, and any stored months outside the forecast window that are not Not started. Missing session returns 401. Another Project Manager's project returns 403 and no project data. An unknown or inactive project returns 404. A database failure returns 503.
- `GET /api/forecaster/technologies` returns seeded technologies and skill suggestions. A named inactive or unknown project returns 404 and no technology payload for every persona, including System Admin, before ownership is checked. A named project the caller may not view returns 403. Missing session returns 401. A refused caller returns 403.
- There is no create-project route and no baseline-edit route.
- In process, later units call the project list, the project baseline, the technology list, the adjacency list, and the owned-project names.

## Hand-offs

- Access authorizes the page and the project, and creates the first Phoenix ownership when this unit asks.
- Monthly forecasting registers the month-status contribution and the demo submission. This unit asks that contribution for window months and, on Project baseline, for stored months outside the window.
- Users & roles reads owned-project names from this unit.
- Forecast, reporting, and the skill matcher read projects, baselines, technologies, and adjacency from this unit.
- Projects and baseline writes no audit entry.

## Out of scope

- Creating a project or editing a baseline in the application.
- Writing forecast rows, notes, submissions, or revisions.
- The submission tracker, org report, skill matcher, and advisor.

## Assumptions & Open Questions

None.
