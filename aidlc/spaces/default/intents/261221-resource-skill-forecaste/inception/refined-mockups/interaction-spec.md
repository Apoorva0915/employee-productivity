# Interaction Specification

## Upstream Context

This specification follows `wireframes.md`, `user-flow.md`, `stories.md`, `requirements.md`, and `team-practices.md`. It describes how the screens in `mockups.md` behave. [Q3] [Q4]

## Flows

### Flow: Sign in and land on the persona home

Persona: Project Manager, Management, System Admin, Employee, Manager
Trigger: The user submits the existing sign-in form.

1. Sign in -> enter email and password, or use SSO -> the existing session is created.
2. Success -> no allowed internal return path -> Project Manager lands on Projects, Management on Org report, System Admin on Users & roles, and a user with no forecaster persona on Tasks.
3. Success -> an allowed internal return path was requested -> that path opens.

Success outcome: the user is on the home page for their persona.
Error paths:
- Invalid credentials -> "Invalid email or password" -> try again.
- Session expires during a later flow -> existing sign-in page. Saved forecast data remains.

### Flow: Forecast a month

Persona: Project Manager, System Admin
Trigger: Open a forecast month from the project baseline.

1. Forecast month -> Add people -> the Add people dialog opens.
2. Dialog -> fill role, technology, skills, change, probability, and reason -> Add to the month -> the rows are saved on the draft.
3. Draft row -> Edit -> the same dialog opens with that row.
4. Draft row -> Remove -> a confirmation dialog names the row -> confirm removes it.
5. Month note -> Save draft -> the note is saved.
6. Draft -> Submit -> a confirmation dialog -> the month is locked.
7. Submitted month -> Revise -> a new draft version is copied from the latest submitted version.

Success outcome: the month is submitted and locked.
Error paths:
- Invalid row -> the field is named and nothing from that save is stored. The typed input stays.
- Draft changed elsewhere -> "This draft changed after you loaded it. Your changes were not saved." [ Reload latest draft ]
- Unsaved note or open unsaved row form -> leaving warns before discarding that input.

### Flow: Review the org report

Persona: Management, System Admin
Trigger: Open Org report.

1. Org report -> change view or filters -> the report updates immediately.
2. Export CSV -> download uses the filters currently selected.

Success outcome: the filtered submitted forecasts are visible.
Error paths:
- Load fails -> "The org report could not be loaded." [ Retry ]
- No matching submitted data -> "No submitted data for this selection."

### Flow: Review an advisor draft

Persona: Management, System Admin
Trigger: Draft recommendation.

1. Advisor -> Draft recommendation -> drafting state.
2. Draft appears -> Edit draft makes it editable in place.
3. Accept, Accept with edits, or Reject records the decision.

Success outcome: the decision is recorded. Forecast rows do not change.
Error paths:
- Gemini cannot draft, times out after 30 seconds, or returns the wrong structure -> "The advisor draft is unavailable." [ Try again ]. The matcher stays usable.
- Five runs in 10 minutes -> "You can start 5 advisor runs in 10 minutes. Try again later."

## Component: Shared navigation

| Field | Value |
|---|---|
| Component | Shared navigation |
| Description | Shows the productivity links and the forecaster links the user can open |
| Category | navigation |

### States

| State | Description | Trigger |
|---|---|---|
| default | Links for the signed-in persona | page load |
| hover | Link background uses the muted surface | mouseover |
| focus | Visible focus ring | Tab |
| current | Current page is marked | the page is open |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| persona | Project Manager, Management, System Admin, or none | yes | none | Which forecaster links appear |
| existingRole | employee, manager, or pilot_admin | yes | — | Whether Admin appears |
| forecastWindow | three month labels | yes | — | Shown in the header when a forecaster persona is present |
| trackerCount | number | no | 0 | Projects not submitted for the first month of the window |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| desktop (>=1024px) | Top header plus left menu on forecaster pages |
| narrower desktop (<1024px) | Left menu moves under the header and wraps |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | Two navigation landmarks: Primary in the header and Forecaster menu on the left |
| Keyboard interaction | Tab moves through links. Enter follows a link |
| Label / aria-label | Visible link text. The tracker count has a text alternative |
| Contrast ratio | WCAG 2.1 AA |
| Screen reader | Current page is announced through aria-current |
| Focus management | Skip link is the first focusable element |

### Usage Example

```text
<SharedNavigation persona="Management" existingRole="manager" forecastWindow={window} />
```

## Component: Status chip

| Field | Value |
|---|---|
| Component | Status chip |
| Description | Shows a month status in text |
| Category | display |

### States

| State | Description | Trigger |
|---|---|---|
| Submitted vN | Latest submitted version | a submitted version exists |
| Submitted · no change | Submitted with no rows | a submitted month has no rows |
| Draft only | Draft and no submitted version | a draft exists and nothing is submitted |
| Not started | No draft and no submitted version | no forecast exists |
| Revision draft vN | Shown on the forecast month being revised | a revision draft is open |

Projects and the tracker keep Submitted vN while a revision draft exists. The forecast month itself says Revision draft vN.

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| status | submitted, no-change, draft, not-started, revision | yes | — | Status shown |
| version | number | no | — | Version number |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| all desktop widths | Chip stays on one line when possible and wraps with the month label |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | text |
| Keyboard interaction | Not a separate control unless the chip is inside a month link |
| Label / aria-label | Visible status text |
| Contrast ratio | WCAG 2.1 AA |
| Screen reader | Status is read as text, not colour alone |
| Focus management | None |

### Usage Example

```text
<StatusChip status="submitted" version={1} />
```

## Component: Add people dialog

| Field | Value |
|---|---|
| Component | Add people dialog |
| Description | Adds one or more rows to a draft month |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | One empty row | Add people or Add row |
| editing | One existing row filled | Edit |
| loading | Save button says Saving… | confirm |
| error | Field messages under the fields | invalid values |
| conflict | Draft changed elsewhere | save refused because the draft changed |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| month | month | yes | — | Month being edited |
| rows | forecast rows | yes | one empty row | Rows in the dialog |
| technologies | seeded technology list | yes | — | Technology choices |
| skillSuggestions | skills for the chosen technology | yes | — | Baseline skills and seeded skills |

### Fields

| Field | Rule | Message |
|---|---|---|
| Role | Required. Tech Lead, Developer, QA, Business Analyst, Scrum Master / PM | Pick a role |
| Technology | Required. Seeded technology list only | Pick a technology for this row |
| Skills | Optional. At most 500 characters. No email address or run of 10 digits | Remove the email address or phone number from Skills. |
| Change | Required non-zero whole number | Change must be a non-zero whole number |
| Probability | Required whole number from 0 to 100 | Probability must be from 0 to 100 |
| Reason | Required. New project or Existing account | Choose a reason |

Projected headcount is the baseline plus the net of the latest submitted earlier months plus the draft's own rows. A save is refused when that role and technology would go below zero, including when a later submitted month would go below zero.

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| desktop (>=1024px) | Dialog is up to 720px wide |
| narrower desktop | Dialog fills the available width and scrolls inside itself |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | dialog, aria-modal |
| Keyboard interaction | Tab stays inside the dialog. Escape closes it |
| Label / aria-label | Every field has a visible label |
| Contrast ratio | WCAG 2.1 AA |
| Screen reader | Errors are linked to their fields |
| Focus management | Opening focuses the first field. Closing returns focus to the opening button |

### Usage Example

```text
<AddPeopleDialog month="2027-02" onSaved={refreshDraft} onClose={closeDialog} />
```

## Component: Confirmation dialog

| Field | Value |
|---|---|
| Component | Confirmation dialog |
| Description | Confirms submit, remove row, reject advisor draft, and reassignment |
| Category | feedback |

### States

| State | Description | Trigger |
|---|---|---|
| default | Names the action and its effect | the action is chosen |
| loading | Confirm button says Working… | confirm |

### Messages

| Action | Message |
|---|---|
| Submit | Submit Feb 2027? This locks the month. |
| Submit with no rows | Submit Feb 2027 with no rows (no change)? |
| Remove row | Remove Developer on Java (+1)? |
| Reject advisor draft | Reject this recommendation? It will not be used. |
| Reassign | Reassign Phoenix from Pallav Jain to Hari Shankar? |
| Leave unsaved input | Leave without saving? Unsaved changes will be discarded. |

Submitting also saves an unsaved valid note first. If the note is invalid, the submit does not proceed and the note error is shown. [Q3]

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| all desktop widths | Dialog stays inside the viewport |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | alertdialog |
| Keyboard interaction | Escape cancels |
| Label / aria-label | Title names the action |
| Contrast ratio | WCAG 2.1 AA |
| Screen reader | Title and message are announced |
| Focus management | Cancel receives initial focus for destructive actions. Closing returns focus to the trigger |

### Usage Example

```text
<ConfirmDialog title="Submit Feb 2027?" onConfirm={submit} onCancel={close} />
```

## Component: Role tile

| Field | Value |
|---|---|
| Component | Role tile |
| Description | Shows Current, this month's change, and After |
| Category | display |

### States

| State | Description | Trigger |
|---|---|---|
| draft | Rows can be edited | draft month and an editor |
| locked | Rows are read-only | submitted month, Management, or a month outside the window |
| empty | No change this month | no rows for that role |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| role | role | yes | — | Role shown |
| current | number | yes | — | Baseline for that role |
| change | number | yes | — | This month's change |
| after | number | yes | — | Current plus earlier submitted months plus this month |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| desktop | Five tiles in one row when space allows |
| narrower desktop | Tiles wrap |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | region labelled by the role heading |
| Keyboard interaction | Edit, Remove, and Add row are buttons |
| Label / aria-label | Edit and Remove name the row |
| Contrast ratio | WCAG 2.1 AA |
| Screen reader | The tile text includes "After includes earlier submitted months." |
| Focus management | After a row is added, focus moves to the new row |

### Usage Example

```text
<RoleTile role="Developer" current={12} change={1} after={14} />
```

## Component: Month note

| Field | Value |
|---|---|
| Component | Month note |
| Description | Optional note for the month |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | Empty or saved note | page load |
| unsaved | Unsaved note | typing |
| error | Over 280 characters or personal data | validation |
| locked | Cannot be edited | submitted month or read-only viewer |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| value | string | yes | empty | Note text |
| limit | number | yes | 280 | Character limit |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| all desktop widths | Full width of the forecast content |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | textbox |
| Keyboard interaction | Native textarea |
| Label / aria-label | Visible label Month note (optional). Hint: Do not enter email addresses or phone numbers. |
| Contrast ratio | WCAG 2.1 AA |
| Screen reader | Character count and error are described by the field |
| Focus management | Stays in the note |

### Usage Example

```text
<MonthNote value={note} limit={280} />
```

## Component: Report filters

| Field | Value |
|---|---|
| Component | Report filters |
| Description | Filters the org report |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | Monthly view, first month, all roles, technologies, and projects | page load |
| filtered | One or more filters are not All | filter change |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| view | Monthly or 3-month consolidated | yes | Monthly | Report view |
| month | month | yes | first month | Used in Monthly view |
| role | role or All | yes | All | Role filter |
| technology | technology or All | yes | All | Technology filter |
| project | project or All | yes | All | Project filter |

Filters apply as soon as they change. Clear filters restores All. Export CSV uses the current filters. [Q8]

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| desktop | Filters sit on one wrapping row |
| narrower desktop | Filters wrap |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | group |
| Keyboard interaction | Native selects and radio buttons |
| Label / aria-label | Visible labels |
| Contrast ratio | WCAG 2.1 AA |
| Screen reader | Result count is announced politely |
| Focus management | Focus stays on the filter |

### Usage Example

```text
<ReportFilters view="Monthly" onChange={reloadReport} />
```

## Component: Data table

| Field | Value |
|---|---|
| Component | Data table |
| Description | Projects, tracker, report, matcher, users, and audit |
| Category | display |

### States

| State | Description | Trigger |
|---|---|---|
| loading | Skeleton rows | load |
| empty | Empty-state sentence | no rows |
| error | Error banner and Retry | load failed |
| populated | Table rows | data loaded |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| columns | column list | yes | — | Headers |
| rows | row list | yes | — | Data |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| desktop | Table fits the content width |
| narrower desktop | Horizontal scroll inside the table region |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | table |
| Keyboard interaction | Table region is reachable when it scrolls |
| Label / aria-label | Column headers and a caption |
| Contrast ratio | WCAG 2.1 AA |
| Screen reader | Headers are associated with cells |
| Focus management | Row actions are buttons |

### Usage Example

```text
<table><caption>Submitted lines</caption>…</table>
```

## Component: Persona choices

| Field | Value |
|---|---|
| Component | Persona choices |
| Description | Assigns or clears a forecaster persona |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | Current persona selected | page load |
| fixed | System Admin · fixed | pilot_admin |
| refused | Projects must be reassigned first | owner tries to change persona |
| saved | Persona updated and recorded | successful change |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| persona | none, Project Manager, Management, System Admin | yes | none | Current persona |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| desktop | Choices sit on the user row |
| narrower desktop | Choices wrap under the user |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | radiogroup |
| Keyboard interaction | Arrow keys move between choices |
| Label / aria-label | Forecaster persona for the named user |
| Contrast ratio | WCAG 2.1 AA |
| Screen reader | Selected choice and result are announced |
| Focus management | Stays on the chosen option |

### Usage Example

```text
<PersonaChoices user={user} />
```

## Component: Advisor draft

| Field | Value |
|---|---|
| Component | Advisor draft |
| Description | Reviews a Gemini draft |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| before draft | Ask the advisor for a draft recommendation | page load |
| drafting | Preparing advisor draft… | Draft recommendation |
| pending | Pending review | draft received |
| editing | Draft is editable in place | Edit draft |
| accepted | Accepted | Accept |
| accepted with edits | Accepted with edits | Accept with edits |
| rejected | Rejected | Reject confirmed |
| unavailable | The advisor draft is unavailable | Gemini failure, 30-second timeout, or invalid structure |
| limited | Five runs in 10 minutes | rate limit |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| draft | summary, recommendations, training outline | no | — | Draft content |
| decision | pending, accepted, accepted with edits, rejected | no | pending | Review decision |

Accept with edits is available only after the draft text has been changed. [Q7]
The editable draft shows "Do not enter email addresses or phone numbers."
Advisor output is shown as text.

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| all desktop widths | Draft stays below the matcher |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | region |
| Keyboard interaction | Buttons and textarea are keyboard operable |
| Label / aria-label | Visible labels |
| Contrast ratio | WCAG 2.1 AA |
| Screen reader | Drafting and decision status are announced |
| Focus management | Edit draft moves focus into the draft |

### Usage Example

```text
<AdvisorDraft draft={draft} decision="pending" />
```

## Component: Feedback banner

| Field | Value |
|---|---|
| Component | Feedback banner |
| Description | Loading, empty, error, success, and conflict messages |
| Category | feedback |

### States

| State | Description | Trigger |
|---|---|---|
| loading | Loading message | load |
| empty | Empty-state sentence | no data |
| error | What failed and Retry | failure |
| success | Saved confirmation | successful save |
| conflict | Draft changed | stale save |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| kind | loading, empty, error, success, conflict | yes | — | Banner kind |
| message | string | yes | — | Plain message |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| all desktop widths | Full width of the content |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | status for success and loading, alert for error and conflict |
| Keyboard interaction | Retry is a button |
| Label / aria-label | Visible message |
| Contrast ratio | WCAG 2.1 AA |
| Screen reader | Message is announced |
| Focus management | Error does not steal focus unless it follows a submit |

### Usage Example

```text
<FeedbackBanner kind="error" message="Projects could not be loaded." />
```

## Assumptions & Open Questions

None.
