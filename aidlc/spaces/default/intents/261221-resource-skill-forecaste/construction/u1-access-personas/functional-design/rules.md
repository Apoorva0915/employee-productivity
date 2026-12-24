# Business Rules — u1-access-personas

**Unit:** U1 `u1-access-personas`
**Upstream:** US1.1, US1.2, US8.1, US8.2, US9.1, US10.1, US11.1; FR1, FR8, FR9, FR10, FR11.

```yaml
rules:
  - id: BR1.1
    statement: Successful sign-in lands on the persona home unless an allowed internal return path was requested.
    category: authorization
    applies_to: Existing sign-in
    trigger: Password login, SSO callback, or registration succeeds.
    logic: >
      IF the requested next path is an internal path this user may open THEN use that path.
      ELSE IF the user is a Project Manager THEN land on Projects.
      ELSE IF the user is Management THEN land on Org report.
      ELSE IF the user is System Admin THEN land on Users & roles.
      ELSE land on Tasks.
    violation_behaviour: An external or disallowed next path is ignored.
    source: FR1.1 / FR1.3 / AC1.1.1 / AC1.1.2 / AC1.1.3
  - id: BR1.2
    statement: The shared header shows the persona and allowed forecaster links.
    category: authorization
    applies_to: Shared header
    trigger: A signed-in page is shown.
    logic: >
      IF the user is a Project Manager THEN show Projects.
      IF the user is Management THEN show Projects, Submission tracker, Org report, and Reskill vs hire advisor.
      IF the user is System Admin THEN show Projects, Submission tracker, Org report, Reskill vs hire advisor, Users & roles, and Audit & AI log.
      IF the user has no forecaster persona THEN show no forecaster links.
      Existing productivity links stay available to the users who can already open them.
      IF a forecaster persona is present THEN the shared header also shows the signed-in user, that persona, and the forecast window.
    violation_behaviour: A forecaster link the persona cannot open is not shown.
    source: FR1.4 / AC1.1.4 / AC10.1.1
  - id: BR1.3
    statement: An unauthenticated forecaster request is refused.
    category: authorization
    applies_to: Forecaster pages and APIs
    trigger: A request has no valid session.
    logic: >
      IF a forecaster page is opened without a session THEN send the user to the existing sign-in page.
      IF a forecaster API request has no valid session THEN return 401 and no project or forecast data.
      IF a forecaster screen receives 401 THEN send the user to the existing sign-in page and leave previously saved data unchanged.
    violation_behaviour: No protected data is returned.
    source: FR1.1 / FR11.2 / AC1.1.5 / AC11.1.2
  - id: BR1.4
    statement: The stored persona is read on every request.
    category: authorization
    applies_to: ForecasterPersona
    trigger: Any signed-in request.
    logic: >
      IF a persona was saved THEN the next request uses that stored persona.
      IF the user is pilot_admin THEN the persona is System Admin.
    violation_behaviour: A stale session persona is not used.
    source: FR1.2 / FR1.6 / AC1.1.6
  - id: BR1.5
    statement: Page and project access is enforced on the server.
    category: authorization
    applies_to: Forecaster pages and APIs
    trigger: A signed-in user opens a forecaster page or calls a forecaster API.
    logic: >
      IF the persona may not open that page THEN refuse with 403 and show Access denied.
      IF a Project Manager requests a project they do not own THEN refuse with 403.
      IF Management attempts a forecast write THEN refuse with 403.
      IF the user has no forecaster persona THEN that user may open no forecaster page.
      IF the user is Management THEN that user may view every active project and edit none.
      IF the user is System Admin THEN that user may view and edit every project.
    violation_behaviour: No protected data is returned and nothing is changed.
    source: FR1.5 / NFR2 / AC1.2.1 / AC1.2.2
  - id: BR1.6
    statement: Forecaster screens are keyboard-operable and do not rely on color alone.
    category: policy
    applies_to: Forecaster screens and shared forecaster UI
    trigger: A forecaster screen is shown.
    logic: >
      IF a forecaster action is offered THEN it can be completed by keyboard.
      Status is shown with text and an icon.
      Every forecaster action is available in current desktop Chrome, Edge, Firefox, and Safari.
    violation_behaviour: The screen is incomplete until those actions are available.
    source: NFR3 / NFR4 / AC1.2.3 / AC1.2.4
  - id: BR1.7
    statement: Only a System Admin can list users and change a forecaster persona.
    category: authorization
    applies_to: Users & roles
    trigger: A user opens Users & roles or saves a persona.
    logic: >
      IF the caller is not System Admin THEN refuse with 403.
      IF the target is pilot_admin THEN refuse a Project Manager or Management assignment.
      IF the target Project Manager still owns projects, read from this unit's ProjectOwnership rows, THEN refuse clearing or changing that persona.
      ELSE save the chosen persona beside the existing role.
      The ownership check and the persona write happen in one transaction.
    violation_behaviour: The persona stays as it was.
    source: FR8.1 / FR8.2 / FR8.3 / FR8.5 / AC8.1.1 / AC8.1.2 / AC8.1.3 / AC8.1.4 / AC8.1.5
  - id: BR1.8
    statement: Only a System Admin can reassign ownership, and only to another Project Manager.
    category: authorization
    applies_to: ProjectOwnership
    trigger: Reassign is saved.
    logic: >
      IF the caller is not System Admin THEN refuse with 403.
      IF the new owner is not another Project Manager THEN refuse the reassignment.
      ELSE change ownership and append OWNERSHIP_REASSIGN in the same transaction.
      The check that the new owner is a Project Manager and the ownership write happen in that same transaction.
    violation_behaviour: Ownership stays as it was.
    source: FR8.4 / AC8.2.1 / AC8.2.2 / AC8.2.3
  - id: BR1.9
    statement: Audit entries are insert-only and share the transaction of the change.
    category: constraint
    applies_to: AuditEntry
    trigger: A forecaster change is saved, or an audit entry is updated or deleted.
    logic: >
      IF a forecaster change is saved THEN append its audit entry in that same transaction, including the before and after values.
      IF anyone tries to update or delete an audit entry THEN refuse.
      IF the audit trail is read THEN authorize System Admin first.
    violation_behaviour: A failed save leaves the previous saved data.
    source: FR9.1 / FR9.2 / FR9.3 / NFR5 / AC9.1.1 / AC9.1.2 / AC9.1.4 / AC9.1.5
  - id: BR1.10
    statement: An empty audit result is distinct from a failed audit load.
    category: policy
    applies_to: Audit trail
    trigger: The audit trail is loaded.
    logic: >
      IF the load succeeds and no rows match THEN say no audit rows match these filters.
      IF the load fails THEN say what failed and offer Retry.
    violation_behaviour: A failed load is not shown as an empty result.
    source: FR9.3 / FR11.1 / AC9.1.3 / AC11.1.1
  - id: BR1.11
    statement: Existing productivity features remain.
    category: policy
    applies_to: Existing productivity features
    trigger: Access and personas is added.
    logic: >
      IF a user opens Tasks, Daily summary, or Weekly summary THEN those existing features still work.
      Manager-to-reportee access stays as it is.
    violation_behaviour: Existing productivity tests must still pass.
    source: FR10 / NFR7 / NFR9 / AC10.1.2 / AC10.1.3 / AC10.1.4
  - id: BR1.12
    statement: Stored free text is preserved as text.
    category: constraint
    applies_to: Stored audit before and after values
    trigger: Free text is stored or shown.
    logic: >
      IF text contains commas, quotes, newlines, or non-ASCII characters THEN store and show it unchanged.
    violation_behaviour: Markup is displayed as text.
    source: FR11.3 / AC11.1.3
  - id: BR1.13
    statement: A user with no stored display name is named by the part of the email before @.
    category: calculation
    applies_to: Display name
    trigger: A user name is shown.
    logic: >
      IF a display name is stored THEN use it.
      ELSE use the part of the email before @.
    violation_behaviour: The user is still named.
    source: FR8.1 / AC8.1.1
  - id: BR1.14
    statement: Access computes the forecast window.
    category: calculation
    applies_to: Access context
    trigger: Access context is loaded.
    logic: >
      IF access context is loaded THEN the forecast window is the next three calendar months after the current month in Asia/Kolkata.
    violation_behaviour: A window that includes the current month is not used.
    source: FR3.1
  - id: BR1.15
    statement: Access creates the first project ownership.
    category: constraint
    applies_to: ProjectOwnership
    trigger: The demo seed provides a project.
    logic: >
      IF a provided project has no ownership THEN access creates the first ProjectOwnership for that project.
      Projects and baseline asks access to create that ownership.
      Access seeds the Project Manager who owns Phoenix, the Project Manager who owns no project, the Management user, and the System Admin.
      Reseeding does not duplicate or overwrite existing records and does not move the demo submission.
    violation_behaviour: An existing ownership is not overwritten by reseeding.
    source: FR2.6
```


## Rules summary

| ID | Rule |
|---|---|
| BR1.1 | Sign-in landing follows the persona home or an allowed internal return path. |
| BR1.2 | The shared header shows allowed forecaster links. |
| BR1.3 | Unauthenticated forecaster requests are refused. |
| BR1.4 | The stored persona is read on every request. |
| BR1.5 | Page and project access is enforced on the server. |
| BR1.6 | Forecaster screens are keyboard-operable. |
| BR1.7 | Only a System Admin changes a forecaster persona. |
| BR1.8 | Ownership can be reassigned only to another Project Manager. |
| BR1.9 | Audit entries are insert-only. |
| BR1.10 | Empty and failed audit loads are distinct. |
| BR1.11 | Existing productivity features remain. |
| BR1.12 | Stored free text is preserved. |
| BR1.13 | A missing display name falls back to the email local part. |
| BR1.14 | Access computes the forecast window. |
| BR1.15 | Access creates the first project ownership. |

## Assumptions & Open Questions

None.
