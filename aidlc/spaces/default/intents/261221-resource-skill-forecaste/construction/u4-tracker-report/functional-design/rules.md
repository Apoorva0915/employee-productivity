# Business Rules — u4-tracker-report

**Unit:** U4 `u4-tracker-report`
**Upstream:** US4.1, US5.1, US5.2, US11.1; FR4, FR5, FR11, NFR1.

```yaml
rules:
  - id: BR4.1
    statement: The submission tracker shows each active project and each forecast-window month.
    category: policy
    applies_to: TrackerProjectMonth
    trigger: Management or System Admin opens the submission tracker.
    logic: >
      The forecast window is the next three calendar months after the current month, using Asia/Kolkata.
      Each active project has one cell for each window month.
      Inactive projects are omitted.
    violation_behaviour: An inactive project does not appear on the tracker.
    source: FR4 / FR4.1 / AC4.1.1
  - id: BR4.2
    statement: A draft-only month counts as not submitted, and a submitted month with no rows shows Submitted · no change.
    category: calculation
    applies_to: TrackerProjectMonth
    trigger: The tracker labels a project-month.
    logic: >
      A cell shows one of Submitted with its version, Submitted · no change, Draft only, or Not started.
      Draft only and Not started count as not submitted.
      A submitted month with no rows counts as submitted and shows Submitted · no change.
    violation_behaviour: A draft is never labelled submitted.
    source: FR4.1 / AC4.1.2
  - id: BR4.3
    statement: For each window month, the tracker shows how many active projects have not submitted, out of all active projects.
    category: calculation
    applies_to: TrackerMonthSummary
    trigger: The tracker is built.
    logic: >
      For each window month, notSubmitted is the number of active projects whose cell is Draft only or Not started.
      total is the number of active projects.
    violation_behaviour: A submitted month is not counted in notSubmitted.
    source: FR4.2
  - id: BR4.4
    statement: Only Management and System Admin can open the tracker. A Project Manager receives 403.
    category: authorization
    applies_to: Submission tracker
    trigger: A signed-in user opens the tracker or its route.
    logic: >
      Management and System Admin can open the tracker.
      A Project Manager receives 403 and no tracker data.
      A user with no forecaster persona receives 403 and no tracker data.
      An unauthenticated request receives 401.
      View opens that project's forecast read-only for Management.
    violation_behaviour: A refused request returns no tracker data.
    source: FR4.3 / AC4.1.3
  - id: BR4.5
    statement: The shared navigation count is the number of active projects that have not submitted the first window month.
    category: calculation
    applies_to: TrackerMonthSummary
    trigger: The shared header loads the tracker count for Management or System Admin.
    logic: >
      The count is the number of active projects that have not submitted the first month of the forecast window.
      When the count cannot be read, the count stays unset.
    violation_behaviour: A failed count does not show zero in place of the missing count.
    source: FR4.2
  - id: BR5.1
    statement: The org report counts only the latest submitted version of each project-month.
    category: constraint
    applies_to: OrgReport
    trigger: Management or System Admin opens the org report.
    logic: >
      Drafts are excluded. A revision draft does not change the report until it is submitted.
      Additions are the sum of positive changes. Deletions are the sum of negative changes. Net equals additions plus deletions.
      Only active projects are counted.
    violation_behaviour: A draft change does not appear on the report.
    source: FR5.1 / AC5.1.1
  - id: BR5.2
    statement: Monthly and 3-month views and the role, technology, and project filters combine.
    category: policy
    applies_to: OrgReport
    trigger: A viewer changes the view or a filter.
    logic: >
      Monthly view uses the selected month. When no month is selected, Monthly view uses the first month of the forecast window.
      In 3-month consolidated view, the totals, by-role, by-technology, and submitted lines use all three window months.
      The month-by-month table always shows all three months and a 3-month total.
      Role, technology, and project filters combine, and every report figure uses those filters together.
      Clear filters restores Monthly view, the first window month, and All.
    violation_behaviour: A figure that ignores an active filter is not shown.
    source: FR5.2 / AC5.1.2 / AC5.1.3
  - id: BR5.3
    statement: The report shows additions, deletions, net, totals by role, totals by technology and skills, and the submitted lines.
    category: calculation
    applies_to: OrgReport
    trigger: The org report is built.
    logic: >
      The by-role table lists all five roles. Its total equals the overall additions, deletions, and net.
      Submitted lines, when summed, equal those totals.
      The org report returns in under 2 seconds for 95 percent of requests at about 50 projects, 3 months, and about 10 rows per month.
    violation_behaviour: A by-role total that does not match the overall totals is not shown as the report.
    source: FR5.3 / AC5.1.6 / NFR1
  - id: BR5.4
    statement: The hire-versus-reskill signal uses Redeploy, Reskill, Hire, and Unclassified, and those counts add up to the additions.
    category: calculation
    applies_to: HireSignal
    trigger: The org report is built.
    logic: >
      When the matcher slot is filled, the report first loads every latest submitted forecast for the three window months and runs the C9 matcher on that full set.
      It then applies the active view and the role, technology, and project filters, and counts the labels of the filtered demand.
      The signal uses the matcher result on all submitted rows, then shows the labels for the filtered demand.
      Redeploy plus Reskill plus Hire plus Unclassified equals the additions for the same period and filters.
      The signal does not use the label Review.
      When the matcher slot is empty, every addition in the filtered demand is Unclassified, and the report still loads.
      After the matcher is registered, a matcher failure returns 503 and no report data.
    violation_behaviour: A signal whose four counts do not add up to the additions is not shown.
    source: FR5.4 / AC5.1.4
  - id: BR5.10
    statement: Only Management and System Admin can open the org report or export its CSV. A Project Manager receives 403.
    category: authorization
    applies_to: Org report
    trigger: A signed-in user opens the org report, requests the report, or requests the CSV.
    logic: >
      Management and System Admin can open the org report and export its CSV.
      A Project Manager receives 403 and no report data and no CSV.
      A user with no forecaster persona receives 403 and no report data and no CSV.
      An unauthenticated request receives 401.
    violation_behaviour: A refused request returns no report data and no CSV.
    source: FR5 / FR5.5 / AC5.2.3 / NFR2
  - id: BR5.5
    statement: CSV export uses the same period, filters, and values as the screen.
    category: policy
    applies_to: OrgReport
    trigger: Management or System Admin exports the org report.
    logic: >
      The CSV sections are totals, hire-versus-reskill signal, by role, by technology, month by month, and submitted lines.
      The file uses the same period, filters, and values as the screen.
      A text cell that begins with =, +, -, or @ is escaped. Numeric addition and deletion cells stay numeric.
      A value containing a comma, quote, or newline is quoted and reads back unchanged.
      CSV is available when the report is empty.
      Only Management and System Admin can export. A Project Manager receives 403.
    violation_behaviour: A refused export returns no CSV.
    source: FR5.5 / FR11.4 / AC5.2.1 / AC5.2.2 / AC5.2.3 / AC5.2.4
  - id: BR5.6
    statement: An empty report is distinct from a failed load.
    category: policy
    applies_to: OrgReport
    trigger: The report loads.
    logic: >
      When no submitted forecast matches the filters, the report says there is no submitted data for that selection.
      A failed load says what failed and offers Retry. A failed load is not shown as an empty result.
    violation_behaviour: A database failure returns 503 and no report data.
    source: FR5.6 / FR11.1 / AC5.1.5 / AC11.1.1
  - id: BR5.7
    statement: Loading, an expired session, and stored text are distinct on the tracker and the report.
    category: policy
    applies_to: Submission tracker and Org report
    trigger: A tracker or report screen loads or a session expires.
    logic: >
      Loading is shown while the tracker or report loads.
      When the session expires, the next request returns 401 and the user is sent to sign in. Previously saved forecast data remains.
      Skills and notes containing commas, quotes, newlines, or non-ASCII characters are shown unchanged. Markup is displayed as text.
    violation_behaviour: An expired session does not return tracker or report data.
    source: FR11.1 / FR11.2 / FR11.3 / AC11.1.1 / AC11.1.2 / AC11.1.3
  - id: BR5.8
    statement: Tracker and report actions work by keyboard and in the supported desktop browsers.
    category: constraint
    applies_to: Submission tracker and Org report
    trigger: A viewer uses the tracker or the report.
    logic: >
      Every action is available by keyboard. Status is not conveyed by color alone.
      The screens are usable in current desktop Chrome, Edge, Firefox, and Safari.
    violation_behaviour: An action that works only by pointer does not meet this rule.
    source: NFR3 / NFR4
  - id: BR5.9
    statement: Adding the tracker and the report keeps existing productivity features working.
    category: constraint
    applies_to: Existing productivity features
    trigger: The tracker and the org report are added.
    logic: >
      Tasks, reminders, digests, daily and weekly summaries, and manager-to-reportee relationships keep working.
      This unit adds no schema change of its own.
    violation_behaviour: The existing productivity suite remains the regression baseline.
    source: FR10
```

## Rules summary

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

## Assumptions & Open Questions

None.
