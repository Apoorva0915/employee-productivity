# Entities — u4-tracker-report

**Unit:** U4 `u4-tracker-report` (kind: service)
**Upstream:** `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md` (US4.1, US5.1, US5.2, US11.1), `requirements.md`, `components.md`, `contract-summary.md`.

This unit owns the submission tracker, the org report, and the CSV export. It stores no forecast rows. It reads active projects, the latest submitted forecast of each project-month, and month status. It owns a matcher slot. The skill matcher fills that slot later by providing the C9 matcher read.

```yaml
entities:
  - name: Tracker
    description: Submission tracker returned to Management and System Admin.
    attributes:
      - name: months
        logical_type: list
        required: true
        constraints: one TrackerMonthSummary for each forecast-window month
      - name: projects
        logical_type: list
        required: true
        constraints: one TrackerProject for each active project
  - name: TrackerMonthSummary
    description: How many active projects have not submitted one forecast-window month.
    attributes:
      - name: month
        logical_type: string
        required: true
        constraints: YYYY-MM in the forecast window
      - name: notSubmitted
        logical_type: integer
        required: true
        min: 0
      - name: total
        logical_type: integer
        required: true
        min: 0
    constraints:
      - total is the number of active projects.
      - notSubmitted counts Draft only and Not started. Submitted and Submitted · no change are submitted.
  - name: TrackerProject
    description: One active project on the tracker.
    attributes:
      - name: projectId
        logical_type: string
        required: true
        references: Project.id
      - name: name
        logical_type: string
        required: true
      - name: months
        logical_type: list
        required: true
        constraints: one TrackerProjectMonth for each forecast-window month
  - name: TrackerProjectMonth
    description: One active project's status for one forecast-window month.
    attributes:
      - name: month
        logical_type: string
        required: true
        constraints: YYYY-MM in the forecast window
      - name: status
        logical_type: enum
        required: true
        allowed_values: [SUBMITTED, DRAFT_ONLY, NOT_STARTED]
      - name: submittedVersion
        logical_type: integer
        required: false
      - name: noChange
        logical_type: boolean
        required: true
        default: false
  - name: ReportFilters
    description: The period and filters applied to the org report.
    attributes:
      - name: month
        logical_type: string
        required: false
        constraints: YYYY-MM in the forecast window. Absent on Monthly view means the first window month.
      - name: role
        logical_type: enum
        required: false
        allowed_values: [TL, DEV, QA, BA, SM]
      - name: technologyId
        logical_type: string
        required: false
      - name: projectId
        logical_type: string
        required: false
  - name: ChangeTotals
    description: Additions, deletions, and net for one report section.
    attributes:
      - name: additions
        logical_type: integer
        required: true
      - name: deletions
        logical_type: integer
        required: true
      - name: net
        logical_type: integer
        required: true
    constraints:
      - additions is the sum of positive changes.
      - deletions is the sum of negative changes.
      - net equals additions plus deletions.
  - name: HireSignal
    description: Hire-versus-reskill counts for the filtered additions.
    attributes:
      - name: REDEPLOY
        logical_type: integer
        required: true
        min: 0
      - name: RESKILL
        logical_type: integer
        required: true
        min: 0
      - name: HIRE
        logical_type: integer
        required: true
        min: 0
      - name: UNCLASSIFIED
        logical_type: integer
        required: true
        min: 0
    constraints:
      - The four counts add up to the additions for the same period and filters.
      - The label Review is not used.
  - name: RoleTotal
    description: Change totals for one role. The by-role table lists all five roles.
    attributes:
      - name: role
        logical_type: enum
        required: true
        allowed_values: [TL, DEV, QA, BA, SM]
      - name: additions
        logical_type: integer
        required: true
      - name: deletions
        logical_type: integer
        required: true
      - name: net
        logical_type: integer
        required: true
  - name: TechnologyTotal
    description: Change totals for one technology, with its skills.
    attributes:
      - name: technologyId
        logical_type: string
        required: true
      - name: technology
        logical_type: string
        required: true
      - name: skills
        logical_type: string
        required: true
      - name: additions
        logical_type: integer
        required: true
      - name: deletions
        logical_type: integer
        required: true
      - name: net
        logical_type: integer
        required: true
  - name: MonthTotal
    description: Change totals for one forecast-window month.
    attributes:
      - name: month
        logical_type: string
        required: true
        constraints: YYYY-MM in the forecast window
      - name: additions
        logical_type: integer
        required: true
      - name: deletions
        logical_type: integer
        required: true
      - name: net
        logical_type: integer
        required: true
  - name: ReportLine
    description: One submitted forecast row counted by the org report.
    attributes:
      - name: month
        logical_type: string
        required: true
      - name: projectId
        logical_type: string
        required: true
        references: Project.id
      - name: projectName
        logical_type: string
        required: false
      - name: role
        logical_type: enum
        required: true
        allowed_values: [TL, DEV, QA, BA, SM]
      - name: technologyId
        logical_type: string
        required: true
      - name: technology
        logical_type: string
        required: false
      - name: skills
        logical_type: string
        required: false
      - name: change
        logical_type: integer
        required: true
      - name: probability
        logical_type: integer
        required: false
      - name: reason
        logical_type: enum
        required: false
        allowed_values: [NEW_PROJECT, EXISTING_ACCOUNT]
  - name: OrgReport
    description: Org-wide figures from the latest submitted version of each project-month. Drafts are excluded.
    attributes:
      - name: view
        logical_type: enum
        required: true
        allowed_values: [MONTHLY, CONSOLIDATED]
        default: MONTHLY
      - name: filters
        logical_type: ReportFilters
        required: true
      - name: totals
        logical_type: ChangeTotals
        required: true
      - name: signal
        logical_type: HireSignal
        required: true
      - name: byRole
        logical_type: list
        required: true
        constraints: one RoleTotal for each of the five roles
      - name: byTechnology
        logical_type: list
        required: true
      - name: monthByMonth
        logical_type: list
        required: true
        constraints: all three forecast-window months, plus the 3-month total
      - name: lines
        logical_type: list
        required: true
        constraints: ReportLine values for the active period and filters
  - name: MatcherSlot
    description: Matcher contribution owned by this unit. This is not a C10 slot. C10 is owned by access. The skill matcher fills this slot later by providing the C9 matcher read.
    attributes:
      - name: registered
        logical_type: boolean
        required: true
        default: false
    constraints:
      - When the slot is empty, the matcher is not called, and every addition in the filtered demand is Unclassified.
      - When the slot is filled, the report loads every latest submitted forecast for the three window months and calls the C9 matcher on that full set before view and filters are applied.
      - When the filled matcher fails, the report is unavailable.
relationships:
  - from: Tracker
    to: TrackerMonthSummary
    cardinality: one-to-many
    direction: Tracker includes TrackerMonthSummary by month
  - from: Tracker
    to: TrackerProject
    cardinality: one-to-many
    direction: Tracker includes TrackerProject
  - from: TrackerProject
    to: TrackerProjectMonth
    cardinality: one-to-many
    direction: TrackerProject includes TrackerProjectMonth by month
  - from: OrgReport
    to: ReportFilters
    cardinality: one-to-one
    direction: OrgReport includes ReportFilters
  - from: OrgReport
    to: ChangeTotals
    cardinality: one-to-one
    direction: OrgReport includes overall ChangeTotals
  - from: OrgReport
    to: HireSignal
    cardinality: one-to-one
    direction: OrgReport includes HireSignal
  - from: OrgReport
    to: RoleTotal
    cardinality: one-to-many
    direction: OrgReport includes RoleTotal
  - from: OrgReport
    to: TechnologyTotal
    cardinality: one-to-many
    direction: OrgReport includes TechnologyTotal
  - from: OrgReport
    to: MonthTotal
    cardinality: one-to-many
    direction: OrgReport includes MonthTotal
  - from: OrgReport
    to: ReportLine
    cardinality: one-to-many
    direction: OrgReport includes ReportLine
  - from: OrgReport
    to: MatcherSlot
    cardinality: many-to-one
    direction: OrgReport reads MatcherSlot
```

The tracker is a read of active projects and month status. The org report and the CSV are reads of the latest submitted forecasts. The matcher slot is owned by this unit. The skill matcher fills it later. Until then, every filtered addition is Unclassified.

## Assumptions & Open Questions

None.
