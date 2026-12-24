# Business Rules — u3-monthly-forecast

**Unit:** U3 `u3-monthly-forecast`
**Upstream:** US3.1, US3.2, US3.3, US3.4, US11.1; FR3, FR11.

```yaml
rules:
  - id: BR3.1
    statement: The forecast window is the next three calendar months, and each project-month has its own status.
    category: constraint
    applies_to: ForecastVersion
    trigger: A forecast month is opened or written.
    logic: >
      The forecast window is the next three calendar months after the current month, using Asia/Kolkata.
      Each project-month has its own status: not started, draft only, or submitted.
      IF a write names a month outside that window THEN reject the write and store nothing.
      A month that has left the window can still be viewed when a forecast is stored, and cannot be edited.
    violation_behaviour: An out-of-window write stores nothing. A stored month that left the window stays readable.
    source: FR3.1 / AC3.1.8
  - id: BR3.2
    statement: An editor adds one or more valid rows to a draft month.
    category: validation
    applies_to: ForecastRow
    trigger: An authorized editor adds rows to a draft month in the forecast window.
    logic: >
      Each row has a role, a technology, skills, a non-zero whole-number change, a probability from 0 to 100 inclusive, and a reason of New project or Existing account.
      Roles are Tech Lead, Developer, QA, Business Analyst, and Scrum Master / PM.
      Technology is chosen from the seeded technology list. Free-text technology is rejected.
      A new row has no default probability.
      IF a row is invalid THEN name the field and store nothing from that save.
      Opening a month that is not started shows an empty draft view and stores nothing. The first successful write creates the draft.
    violation_behaviour: Change 0 or 1.5, or probability -1 or 101, names the field and stores nothing.
    source: FR3.2 / AC3.1.1 / AC3.1.4
  - id: BR3.3
    statement: Technology choices are the seeded technologies, and skills are suggested for the chosen technology.
    category: policy
    applies_to: Add people
    trigger: An editor chooses a technology on the Add people form.
    logic: >
      The choices are .NET, Java, Python, Node.js, Angular, React, Manual Testing, Selenium, Power BI, SQL Server, Business Analysis, and Agile / Scrum.
      Free-text technology is rejected.
      When a technology is chosen, skill suggestions come from that technology's baseline skills and the seeded skill list.
      Skills may be empty. Skills longer than 500 characters are refused and nothing is stored.
    violation_behaviour: A technology that is not on the seeded list is not stored.
    source: AC3.1.2 / AC3.1.3
  - id: BR3.4
    statement: An editor can edit or remove a draft row. Removing a row asks for confirmation that names the row.
    category: policy
    applies_to: ForecastRow
    trigger: An authorized editor edits or removes a draft row.
    logic: >
      IF the editor edits a draft row with valid values THEN the edited row is saved. The same row rules apply on edit.
      IF the editor removes a draft row and confirms THEN the row is removed.
      The confirmation names the row.
      IF the month is submitted THEN the edit or removal is refused.
    violation_behaviour: An invalid edit stores nothing. A cancelled removal keeps the row.
    source: FR3.3 / AC3.2.1 / AC3.2.2
  - id: BR3.5
    statement: A month note is optional and at most 280 characters. A submitted note cannot be edited.
    category: validation
    applies_to: ForecastVersion.note
    trigger: An editor saves a month note.
    logic: >
      A note of 280 characters is stored. A note of 281 characters is refused, and the message says the limit is 280.
      A submitted month's note cannot be edited.
    violation_behaviour: A refused note leaves the previous note unchanged.
    source: FR3.4 / AC3.2.3
  - id: BR3.6
    statement: Each role tile shows Current, this month's change, and After.
    category: calculation
    applies_to: Role totals
    trigger: A forecast month is shown.
    logic: >
      Current is the baseline headcount for that role.
      This month's change is the sum of change on the rows for that role in the version being shown, across that role's technologies.
      When a revision draft exists, the forecast month shows that draft, so this month's change is the draft's change.
      After equals Current plus the net change of the latest submitted version of each earlier month in the window plus this month's change.
      The tile states that After includes earlier submitted months.
      Example: Current 6, earlier submitted months +2, this month's change +2, After 10.
    violation_behaviour: A tile does not omit an earlier submitted month that is still in the window.
    source: FR3.5 / AC3.1.5
  - id: BR3.7
    statement: A release that would make projected headcount negative is refused, and the message names the row.
    category: constraint
    applies_to: ForecastRow
    trigger: A row is saved, or a month is submitted.
    logic: >
      Projected headcount is the baseline for that role and technology, plus the net of the latest submitted earlier months in the window, plus the draft's own rows.
      IF that projected headcount would be negative THEN refuse the save, name the row, and do not store the row.
      IF a later submitted month for that role and technology would go below zero THEN refuse the save.
      Submit repeats the same check before the version is locked.
    violation_behaviour: The row is not stored, and a refused submit leaves the draft unchanged.
    source: FR3.6 / AC3.1.6
  - id: BR3.8
    statement: Submit locks the draft, records the submitter and time, and a second submit of the same draft creates no second version.
    category: policy
    applies_to: ForecastVersion
    trigger: An authorized editor submits a draft month.
    logic: >
      Submit locks that version and records the submitter and the time.
      A month with no rows can be submitted and is recorded as submitted with no change.
      A submitted version cannot be edited.
      IF the same draft is submitted twice THEN return the already submitted month and do not create a second submitted version.
      IF the submit is based on an older revision THEN refuse it and keep the saved draft.
    violation_behaviour: A refused submit changes nothing.
    source: FR3.7 / AC3.3.1 / AC3.3.2 / AC3.3.3
  - id: BR3.9
    statement: Revise copies the latest submitted version into one new draft.
    category: policy
    applies_to: ForecastVersion
    trigger: An authorized editor revises a submitted month.
    logic: >
      Revise creates a new draft version copied from the latest submitted version.
      The earlier submitted version stays unchanged.
      The org report keeps using the latest submitted version until the revision is submitted.
      IF a draft already exists for that project-month THEN a second draft is not created.
    violation_behaviour: A second revise does not create another draft.
    source: FR3.8 / AC3.4.1 / AC3.4.2 / AC3.4.3
  - id: BR3.10
    statement: The owning Project Manager and a System Admin can change a forecast. Management can view and cannot change it.
    category: authorization
    applies_to: Forecast writes
    trigger: A caller reads or writes a forecast.
    logic: >
      A named project is checked for activity first. An unknown or inactive project returns not found and no forecast data, for every persona including System Admin.
      The owning Project Manager and a System Admin can add, edit, remove, save, submit, and revise.
      Management can view every project's forecast and cannot change it. A Management write returns 403 and changes nothing.
      A Project Manager who opens another Project Manager's forecast receives 403 and no forecast data.
      A System Admin submit succeeds, and the audit entry names the System Admin.
      A caller with no session receives 401. A caller with no forecaster persona is refused.
    violation_behaviour: A refused request returns no protected forecast data.
    source: FR3.9 / AC1.2.2 / AC3.3.4 / AC3.3.5
  - id: BR3.11
    statement: A save based on an older copy of a draft is refused, and the saved draft remains.
    category: constraint
    applies_to: ForecastVersion.revision
    trigger: An editor saves a draft that changed after it was loaded.
    logic: >
      Each write carries the revision the editor loaded.
      IF that revision is older than the saved draft THEN refuse the save, say the draft changed, and keep the already saved draft.
    violation_behaviour: The older save stores nothing.
    source: FR3.10 / AC3.2.4
  - id: BR3.12
    statement: Leaving a forecast month with unsaved input warns before that input is discarded. Invalid input keeps what the user typed.
    category: policy
    applies_to: Forecast month
    trigger: An editor leaves a forecast month with unsaved input, or a save is refused as invalid.
    logic: >
      IF the editor leaves the month with unsaved input THEN warn before discarding that input.
      IF the input is invalid THEN keep what the user typed.
    violation_behaviour: Unsaved input is not discarded without a warning.
    source: FR3.11 / AC3.2.5
  - id: BR3.13
    statement: An email address or a run of 10 digits in the month note or skills is refused.
    category: validation
    applies_to: Month note and skills
    trigger: A month note or skills value is saved.
    logic: >
      IF the month note or skills contain an email address or a run of 10 digits THEN reject the save and store nothing.
      Each of those fields shows a hint that personal data must not be entered.
      Ordinary skills text such as "Spring Boot, JUnit" is accepted.
      The server enforces the same rule.
    violation_behaviour: Rejected text is not stored.
    source: FR3.12 / AC3.1.7
  - id: BR3.14
    statement: Each forecast change and its audit entry succeed or fail together.
    category: constraint
    applies_to: Forecast change and audit
    trigger: A row is added, edited, or removed, a note is saved, or a month is submitted or revised.
    logic: >
      Forecast authorizes the change, then writes the forecast change and calls the audit append in the same transaction. Access does not append the forecast audit entry.
      The audit entry records who, when, the action, the project, the month, and the before and after values.
      The entry is stored in the same transaction as the change.
      A database failure returns 503, leaves the previously saved draft unchanged, and writes no audit entry.
      IF the database cannot store the change THEN the previous saved data remains and the user is told the save failed.
      No application action updates or deletes an audit entry.
    violation_behaviour: A failed save leaves the previous forecast and writes no audit entry.
    source: FR9.1 / FR9.2 / AC9.1.1 / AC9.1.5
  - id: BR3.15
    statement: Monthly forecasting supplies month status and the demo submission.
    category: policy
    applies_to: Month status and demo seed
    trigger: Projects asks for month status, or the demo seed runs.
    logic: >
      At application start this unit registers the month-status provider and the demo seed contributor.
      Month status for each requested project and month includes status, submitted version, whether a draft exists, whether the submitted month is no change, and the month's net change.
      Net change is the sum of change on every row of the version that drives the shown status: the latest submitted version when the month is Submitted, otherwise the draft when the month is Draft only. A Not started month has net change 0, and the provider may omit net change only when it has none to report.
      Projects and Project baseline place that optional net change on the HTTP month entry beside status, submitted version, draft, and no change. The shared status type names the first four fields; this provider also returns net change so those screens can show it.
      For one project, the same provider also returns every stored month for that project, including months outside the requested window.
      A month with a submitted version stays Submitted while a later revision draft exists. Net change for that submitted month stays the latest submitted version's net change.
      A draft with no submitted version is Draft only. A month with no stored version is Not started.
      On the first seed, the first month of the forecast window is submitted with +1 Java Developer, +1 React Developer, +1 QA on Manual Testing, and −1 .NET Developer. The other two months are not started.
      IF the seed runs again THEN do not duplicate the submission and do not move it onto the new first month.
      Later units read only the latest submitted version of each project-month, and can ask whether a month has a draft.
    violation_behaviour: Reseeding does not move or recreate the demo submission.
    source: FR2.6 / AC2.2.2 / AC2.2.3
  - id: BR3.16
    statement: The forecast month distinguishes loading, empty, and error, and an expired session sends the user to sign in.
    category: policy
    applies_to: Forecast month
    trigger: A forecast month is loading, empty, fails, or the session expires.
    logic: >
      IF the month is loading THEN show loading.
      IF the month has no rows THEN show that no people have been added. This is distinct from a failed load.
      IF the load fails THEN say what failed and offer Retry. Do not show the error as an empty month.
      IF the session expires THEN the next request returns 401, the user is sent to sign in, and previously saved forecast data remains.
    violation_behaviour: A failed load is not shown as an empty forecast.
    source: FR11 / AC11.1.1 / AC11.1.2
  - id: BR3.17
    statement: Skills and notes are stored and shown unchanged.
    category: constraint
    applies_to: Skills and notes
    trigger: Skills or a note is saved and later shown.
    logic: >
      IF skills or notes contain commas, quotes, newlines, or non-ASCII characters THEN the stored text is unchanged.
      Markup in those fields is displayed as text.
    violation_behaviour: Stored text is not rewritten for display.
    source: FR11.3 / AC11.1.3
  - id: BR3.18
    statement: Every forecast action is available by keyboard, and the screen works in the supported desktop browsers.
    category: policy
    applies_to: Forecast month
    trigger: A user opens the forecast month.
    logic: >
      Every action on the forecast month can be completed by keyboard.
      Status is not shown by color alone.
      The screen is usable in current desktop Chrome, Edge, Firefox, and Safari.
    violation_behaviour: An action that works only with a pointer is not complete.
    source: NFR3 / NFR4 / AC1.2.3 / AC1.2.4
  - id: BR3.19
    statement: Adding the forecast month keeps existing productivity features working and uses a schema migration.
    category: constraint
    applies_to: Existing productivity features
    trigger: Monthly forecasting is added.
    logic: >
      Tasks, reminders, digests, daily and weekly summaries, and manager-to-reportee relationships keep working.
      Schema changes for forecast versions and rows are applied with a migration.
    violation_behaviour: The existing productivity suite remains the regression baseline.
    source: FR10 / AC10.1.1 / AC10.1.3 / AC10.1.4
```

## Rules summary

| ID | Rule |
|---|---|
| BR3.1 | The forecast window is the next three calendar months. |
| BR3.2 | An editor adds valid rows to a draft month. |
| BR3.3 | Technology choices are seeded, and skills are suggested. |
| BR3.4 | A draft row can be edited or removed after confirmation. |
| BR3.5 | A month note is at most 280 characters. |
| BR3.6 | Role tiles show Current, this month's change, and After. |
| BR3.7 | A release that would make headcount negative is refused. |
| BR3.8 | Submit locks the version, and a second submit creates no second version. |
| BR3.9 | Revise copies the latest submitted version into one draft. |
| BR3.10 | Management can view a forecast and cannot change it. |
| BR3.11 | A stale draft save is refused. |
| BR3.12 | Unsaved input is not discarded without a warning. |
| BR3.13 | Personal data in the note or skills is refused. |
| BR3.14 | A forecast change and its audit entry succeed or fail together. |
| BR3.15 | This unit supplies month status and the demo submission. |
| BR3.16 | Loading, empty, error, and an expired session are distinct. |
| BR3.17 | Skills and notes are shown unchanged. |
| BR3.18 | Forecast actions work by keyboard and in the supported browsers. |
| BR3.19 | Existing productivity features stay working. |

## Assumptions & Open Questions

None.
