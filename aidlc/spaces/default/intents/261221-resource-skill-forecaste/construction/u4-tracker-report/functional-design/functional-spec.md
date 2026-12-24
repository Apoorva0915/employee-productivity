# Functional Spec — u4-tracker-report

**Unit:** U4 `u4-tracker-report`
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md` (US4.1, US5.1, US5.2, US11.1), `requirements.md`, `components.md`, `contract-summary.md`.

## Scope

This unit delivers the submission tracker, the org report, and the CSV export. The tracker can see whether a month has a draft. The org report counts only the latest submitted version of each project-month.

Stories: US4.1, US5.1, US5.2, US11.1.

## Assumptions (settled for this Unit)

- When the matcher slot is empty, the report still loads. Every addition in the filtered demand is Unclassified, and Redeploy, Reskill, Hire, and Unclassified add up to those additions. After the matcher is registered, a matcher failure returns 503 and no report data. [Q1]
- When Monthly view has no selected month, it uses the first month of the forecast window. [Q2]
- The tracker count on the shared navigation is the number of active projects that have not submitted the first month of the forecast window.
- CSV sections are totals, hire-versus-reskill signal, by role, by technology, month by month, and submitted lines.
- The matcher slot is owned by this unit, as settled in delivery planning. It is not a C10 slot. C9 is the matcher read the skill matcher provides when it fills the slot.

## Derived entity view

```mermaid
erDiagram
  Tracker ||--o{ TrackerMonthSummary : includes
  Tracker ||--o{ TrackerProject : includes
  TrackerProject ||--o{ TrackerProjectMonth : includes
  OrgReport ||--|| ReportFilters : includes
  OrgReport ||--|| ChangeTotals : includes
  OrgReport ||--|| HireSignal : includes
  OrgReport ||--o{ RoleTotal : includes
  OrgReport ||--o{ TechnologyTotal : includes
  OrgReport ||--o{ MonthTotal : includes
  OrgReport ||--o{ ReportLine : includes
  OrgReport }o--|| MatcherSlot : reads
```

Text fallback: the tracker includes one month summary per window month and one project with a status cell per window month. The org report includes filters, totals, the hire-versus-reskill signal, role totals, technology totals, month totals, and submitted lines, and reads the matcher slot.

## Derived rules summary

| ID | Rule |
|---|---|
| BR4.1 | The tracker shows each active project and each window month. |
| BR4.2 | A draft-only month is not submitted. A submitted month with no rows shows Submitted · no change. |
| BR4.3 | Each month shows how many active projects have not submitted. |
| BR4.4 | Only Management and System Admin can open the tracker. |
| BR4.5 | The navigation count is the number of active projects that have not submitted the first window month. |
| BR5.1 | The org report counts only the latest submitted version. |
| BR5.2 | Views and filters combine. Monthly view defaults to the first window month. |
| BR5.3 | Report totals by role and submitted lines match the overall totals. |
| BR5.4 | The hire-versus-reskill counts add up to the additions. |
| BR5.5 | CSV matches the screen and escapes formula text. |
| BR5.6 | An empty report is distinct from a failed load. |
| BR5.7 | Loading, session expiry, and stored text are distinct. |
| BR5.8 | Tracker and report actions work by keyboard and in the supported browsers. |
| BR5.9 | Existing productivity features stay working. |
| BR5.10 | Only Management and System Admin can open the org report or export its CSV. |

## Workflows

### Open the submission tracker

1. Management or System Admin opens Submission tracker. A Project Manager, a user with no forecaster persona, or an unauthenticated request is refused and receives no tracker data. An unauthenticated request returns 401. A refused signed-in caller returns 403.
2. The tracker reads the active projects and the month status of each forecast-window month.
3. Each active project shows a status for each window month: Submitted with its version, Submitted · no change, Draft only, or Not started.
4. A draft-only month counts as not submitted. A submitted month with no rows counts as submitted and shows Submitted · no change.
5. For each month, the tracker shows how many active projects have not submitted, out of all active projects.
6. When there are no active projects, the tracker says "No active projects."
7. View opens that project's forecast read-only for Management.
8. The shared navigation count is the number of active projects that have not submitted the first window month.

### Open the org report

1. Management or System Admin opens Org report. A Project Manager, a user with no forecaster persona, or an unauthenticated request is refused and receives no report data. An unauthenticated request returns 401. A refused signed-in caller returns 403.
2. The report loads every latest submitted forecast for the three window months of active projects. Drafts are excluded. A revision draft is not counted until it is submitted.
3. When the matcher slot is filled, the report runs the C9 matcher on that full submitted set before any view or filter is applied. When the slot is empty, the matcher is not called.
4. Monthly view then uses the selected month, or the first window month when none is selected. Consolidated view uses all three window months for the totals, by-role, by-technology, and submitted lines.
5. The month-by-month table always shows all three months and a 3-month total.
6. Role, technology, and project filters combine. Every figure uses those filters together.
7. The report returns filters, totals, signal, byRole, byTechnology, monthByMonth, and lines. It shows additions, deletions, net, the hire-versus-reskill signal, totals by role, totals by technology and skills, and the submitted lines. The by-role table lists all five roles, and its total equals the overall totals. Submitted lines, when summed, equal those totals. Each submitted line carries month, project, role, technology, skills, change, probability, and reason.
8. The signal uses Redeploy, Reskill, Hire, and Unclassified. Those four counts add up to the additions for the same period and filters. The label Review is not used. When the matcher slot is filled, the signal counts the matcher labels of the filtered demand. When the slot is empty, every filtered addition is Unclassified and the report still loads.
9. After the matcher is registered, a matcher failure returns 503 and no report data.
10. When no submitted forecast matches the filters, the report says there is no submitted data for that selection. That message is distinct from a failed load.
11. Clear filters restores Monthly view, the first window month, and All.

### Export CSV

1. Management or System Admin exports the on-screen report. A Project Manager, a user with no forecaster persona, or an unauthenticated request is refused and receives no CSV. An unauthenticated request returns 401. A refused signed-in caller returns 403.
2. The file uses the same period, filters, and values as the screen. Each submitted line in the CSV carries probability and reason.
3. The sections are totals, hire-versus-reskill signal, by role, by technology, month by month, and submitted lines.
4. A text cell that begins with =, +, -, or @ is escaped. Numeric addition and deletion cells stay numeric.
5. A value containing a comma, quote, or newline is quoted and reads back unchanged.
6. CSV remains available when the report says there is no submitted data for that selection.

## State machine

The tracker and the report store nothing. Each read is built from the current active projects, month status, and latest submitted forecasts. The two screens have separate read lifecycles.

### Submission tracker

```mermaid
stateDiagram-v2
  [*] --> TrackerLoading
  TrackerLoading --> TrackerReady: active projects are returned
  TrackerLoading --> TrackerEmpty: there are no active projects
  TrackerLoading --> TrackerError: the read fails
  TrackerError --> TrackerLoading: Retry
```

Text fallback: the tracker starts in TrackerLoading. It becomes TrackerReady when active projects are returned, TrackerEmpty with "No active projects." when there are none, or TrackerError when the read fails. Retry starts TrackerLoading again.

### Org report

```mermaid
stateDiagram-v2
  [*] --> ReportLoading
  ReportLoading --> ReportReady: submitted forecasts match the filters
  ReportLoading --> ReportEmpty: no submitted forecast matches the filters
  ReportLoading --> ReportError: the read fails
  ReportError --> ReportLoading: Retry
```

Text fallback: the org report starts in ReportLoading. It becomes ReportReady when submitted forecasts match the filters, ReportEmpty with "There is no submitted data for this selection." when none match, or ReportError when the read fails. Retry starts ReportLoading again.

## Screen states

| Screen | Loading | Empty | Error |
|---|---|---|---|
| Submission tracker | "Loading tracker…" | "No active projects." | "The submission tracker could not be loaded." and Retry |
| Org report | "Loading report…" | "There is no submitted data for this selection." | "The org report could not be loaded." and Retry |

## API surface (behavioural)

Contract C4 lists 200, 400, 401, and 403 on these paths. The shared conventions also apply. A database failure returns 503 as Unavailable, with `application/problem+json`, and no tracker or report data. After the matcher is registered, a matcher failure uses that same Unavailable response.

- `GET /api/forecaster/tracker` returns the tracker. Management and System Admin only. A Project Manager or a user with no forecaster persona returns 403. Missing session returns 401. A database failure returns 503 and no tracker data.
- `GET /api/forecaster/report` returns the org report for view, month, role, technology, and project. Monthly view with no month uses the first window month. The same access rules apply. An invalid month, role, or view returns 400. A database failure returns 503. After the matcher is registered, a matcher failure returns 503 and no report data.
- `GET /api/forecaster/report.csv` returns the CSV for the same filters. It is available when the report is empty. The same access rules apply. A Project Manager returns 403. A database failure, or a registered matcher failure, returns 503 and no CSV.

## Hand-offs

- Access authorizes the tracker and the report. Reporting does not write the audit log.
- Projects and baseline supplies the active projects and their names.
- Monthly forecasting supplies month status and the latest submitted version of each project-month. A revision draft is not counted until it is submitted.
- This unit owns the matcher slot. The skill matcher fills it later by providing the C9 matcher read. Until then, the signal counts every filtered addition as Unclassified. After the slot is filled, the report calls that matcher on every latest submitted forecast for the window, then applies the view and filters.
- This unit registers the tracker count on the shared navigation through C10.

## Out of scope

- Creating or editing a forecast.
- The skill matcher implementation and the advisor.
- Changing a submitted version.

## Assumptions & Open Questions

None.
