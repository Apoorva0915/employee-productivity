# Functional Spec — u3-monthly-forecast

**Unit:** U3 `u3-monthly-forecast`
**Upstream:** `unit-of-work.md`, `stories.md` (US3.1, US3.2, US3.3, US3.4, US11.1), `requirements.md`, `components.md`, `contract-summary.md`.

## Scope

This unit delivers the forecast month: add people, edit and remove rows, save a month note, submit, and revise. It supplies month status to Projects and Project baseline, supplies submitted forecasts to later units, and adds the demo submission.

Stories: US3.1, US3.2, US3.3, US3.4, US11.1.

## Assumptions (settled for this Unit)

- Opening a month that is not started shows an empty draft view and stores nothing. The first successful write creates the draft. A failed write stores nothing. [Q1]
- When a revision draft exists, the forecast month shows the draft, so this month's change is the draft's change. The org report keeps using the latest submitted version until the revision is submitted. [Q2]
- Submitting the same draft twice returns the already submitted month and does not create a second submitted version. A submit based on an older revision is refused and keeps the saved draft. [Q3]
- Skills may be empty. Skills longer than 500 characters are refused. An email address or a run of 10 digits is refused. Ordinary skills text is accepted and shown unchanged. [Q4]
- A named project is checked for activity before the project authorization. An unknown or inactive project returns not found and no forecast data, for every persona including System Admin.

## Derived entity view

```mermaid
erDiagram
  Project ||--o{ ForecastVersion : has
  ForecastVersion ||--o{ ForecastRow : contains
  Technology ||--o{ ForecastRow : used_by
  User ||--o{ ForecastVersion : submitted
```

Text fallback: a Project has forecast versions. Each version contains rows. Each row uses one Technology. A submitted version names the User who submitted it.

## Derived rules summary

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

## Workflows

### Open a forecast month

1. The signed-in user opens a project-month from Projects or Project baseline.
2. The project is checked for activity. An unknown or inactive project is not found, and no forecast data is returned.
3. Access authorizes the project. The owning Project Manager, Management, and System Admin can view it. Another Project Manager receives 403 and no forecast data.
4. A month in the forecast window that is not started shows an empty draft view. Nothing is stored until the first successful write. The response is status Not started, editable when the caller may edit, revision 0, version 1, version status Draft, empty note, empty rows, and role totals from the baseline and earlier submitted months. Submitter and submission time are absent.
5. If a revision draft exists, that draft is shown. Otherwise the latest submitted version is shown. A submitted version includes the submitter and the submission time.
6. A month that has left the window shows the stored forecast and cannot be edited.
7. Role tiles show Current, this month's change, and After, and say that After includes earlier submitted months. This month's change is the sum of row changes for that role on the version being shown.
8. Management sees the month read-only. The owning Project Manager and System Admin can change a month that is still in the window.

### Add, edit, or remove rows

1. The editor adds one or more rows. Each row names a role, a seeded technology, optional skills, a non-zero whole-number change, a probability from 0 to 100, and a reason.
2. Technology choices are the seeded list. Free-text technology is rejected. Skill suggestions come from the chosen technology's baseline skills and the seeded skill list.
3. An invalid row names the field and stores nothing. Invalid input keeps what the user typed.
4. A release that would make projected headcount for that role and technology negative is refused, and the message names the row. A later submitted month that would go below zero is also refused.
5. Editing a draft row uses the same rules. Removing a row asks for confirmation that names the row.
6. A save based on an older revision is refused, says the draft changed, and keeps the saved draft.
7. The change and its audit entry succeed or fail together.

### Save a note, submit, and revise

1. The editor saves an optional note of at most 280 characters. A longer note is refused, and the message says the limit is 280.
2. A note or skills value that contains an email address or a run of 10 digits is refused, and the field shows a hint that personal data must not be entered.
3. Submit locks the draft and records the submitter and the time. A month with no rows is submitted with no change.
4. Submitting the same draft twice returns the already submitted month and creates no second submitted version.
5. A submitted version cannot be edited. Its note cannot be edited.
6. Revise copies the latest submitted version into one new draft. The earlier submitted version stays unchanged. A second revise does not create another draft.
7. Leaving the month with unsaved input warns before that input is discarded.

## State machine

A project-month starts as Not started. The first successful write creates a Draft. Submit makes that version Final and the month Submitted. Revise creates one new Draft copied from the latest Final version, and the month stays Submitted until that draft is submitted. A Final version never returns to Draft.

```mermaid
stateDiagram-v2
  [*] --> NotStarted
  NotStarted --> Draft: first successful write
  Draft --> Final: submit
  Final --> Draft: revise
  Draft --> Final: submit revision
```

Text fallback: Not started becomes Draft on the first successful write. Draft becomes Final on submit. Final becomes a new Draft on revise, and that draft becomes Final when it is submitted.

## Screen states

| Screen | Loading | Empty | Error |
|---|---|---|---|
| Forecast month | "Loading forecast…" | "No people have been added." | "This forecast could not be loaded." and Retry |

## API surface (behavioural)

- `GET /api/forecaster/projects/{projectId}/forecast/{month}` returns the month. A revision draft is opened when one exists. A not-started month returns the empty draft view above and stores nothing. A submitted month includes submitter and submission time. Missing session returns 401. Another Project Manager returns 403 and no forecast data. An unknown or inactive project returns 404. A database failure returns 503.
- `POST .../rows`, `PUT` and `DELETE .../rows/{rowId}`, and `PUT .../draft` change the draft. Invalid input returns 400 and stores nothing. A stale revision returns 409 and keeps the saved draft. A Management write returns 403 and changes nothing. A month outside the window is rejected and stores nothing. A database failure returns 503, leaves the previously saved draft unchanged, and writes no audit entry.
- `POST .../submit` locks the draft. A zero-row submit means no change. Submitting the same draft twice returns the already submitted month, including submitter and submission time. A database failure returns 503 and leaves the draft unchanged.
- `POST .../revise` copies the latest submitted version into one new draft. A second revise returns 409 and creates no second draft. A database failure returns 503 and creates no draft.
- In process, later units call the latest-submitted read and the month-status read. The month-status read includes status, submitted version, whether a draft exists, whether the submitted month is no change, and net change. Net change is the sum of row changes on the version that drives the status.

## Hand-offs

- Access authorizes the forecast page and the project. Forecast authorizes each change, then writes the change and calls the audit append in the same transaction. Access does not append the forecast audit entry.
- At application start this unit registers the month-status provider with projects and baseline, and registers the demo seed contributor with access.
- The coordinated seed runs after projects and baseline has created Project Phoenix and access has created Phoenix ownership. This unit then submits the first forecast-window month. Reseeding does not move or recreate that submission.
- Projects and baseline supplies the project, the baseline, technologies, and skill suggestions, and asks the registered month-status provider for window months and, on Project baseline, for stored months outside the window.
- The submission tracker and the org report read month status and the latest submitted versions. The skill matcher reads the latest submitted rows.
- The advisor draft personal-data rule belongs to the advisor unit. This unit refuses personal data in the month note and skills.

## Out of scope

- Creating a project or editing a baseline.
- The submission tracker, org report, CSV export, skill matcher, and advisor.
- Changing a submitted version in place.

## Assumptions & Open Questions

None.
