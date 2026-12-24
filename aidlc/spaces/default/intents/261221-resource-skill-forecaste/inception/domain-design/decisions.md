# Domain Design Decisions

## Upstream Context

These decisions follow `requirements.md`, `stories.md`, `architecture.md`, `component-inventory.md`, and `team-practices.md`.

## ADR-001: Separate forecaster building blocks

### Context
The forecaster adds access, projects, monthly forecasts, reporting, matching, and an advisor to the existing Employee Productivity Assistant. These concerns change for different reasons.

### Decision
Split the forecaster into ForecasterAccess, TechnologyCatalog, ProjectCatalog, Forecast, AuditLog, Reporting, SkillMatcher, Advisor, and ForecasterUI. Existing productivity components stay. [Q1]

### Consequences
Positive: each concern has one owner. Negative: more components must be coordinated. Security: access decisions stay in ForecasterAccess.

### Alternatives Rejected
- One Forecaster component: forecast, reporting, and advisor would change together.
- Adding forecaster logic to existing task and summary components: that would mix unrelated productivity work with forecasting.

## ADR-002: Forecaster persona beside the existing role

### Context
The existing user role is employee, manager, or pilot_admin. The forecaster needs Project Manager and Management.

### Decision
ForecasterAccess owns an optional forecaster persona beside the existing user. The existing role stays. Every pilot_admin is System Admin. [Q2]

### Consequences
Positive: existing roles are not replaced. Negative: a user can have both an existing role and a forecaster persona. Security: persona changes are audited.

### Alternatives Rejected
- Replace the existing role with a forecaster persona: that would replace existing employee and manager roles.
- Copy the persona into each forecaster component: copies can disagree.

## ADR-003: Versioned forecast months

### Context
A submitted month must stay available to Management while a correction is prepared.

### Decision
Forecast owns each project-month and its versions. A submitted version is never changed. Revising copies the latest submitted version into one new draft version. Reporting reads the latest submitted version. [Q3]

### Consequences
Positive: Management keeps reading the submitted version during a revision. Negative: more than one version can exist for a month. Security: submitted versions cannot be edited.

### Alternatives Rejected
- Overwrite one forecast record: a revision would change the version Management is reading.
- Let Reporting own submitted versions: ownership of one month would be split.

## ADR-004: Separate audit log and AI log

### Context
Forecast changes and advisor runs both need an insert-only record.

### Decision
AuditLog owns the insert-only audit log. Advisor owns a separate insert-only AI log. [Q4]

### Consequences
Positive: advisor runs do not mix with forecast audit entries. Negative: two logs exist. Security: both logs are insert-only.

### Alternatives Rejected
- Store audit entries inside each component: audit ownership would be split.
- Put advisor runs in the audit log: advisor prompts and outputs would mix with forecast changes.

## ADR-005: One deterministic skill matcher

### Context
The org report signal and the advisor both need the same pairing of released people with demand.

### Decision
SkillMatcher is a deterministic component. Reporting and Advisor both use it. Advisor does not change forecast rows. [Q5]

### Consequences
Positive: the report signal and the advisor use the same pairing. Negative: Reporting depends on SkillMatcher. Security: Gemini receives aggregated counts and no names or emails.

### Alternatives Rejected
- Separate matcher calculations: the report and advisor could disagree.
- Let the advisor perform the matching: the pairing would no longer be deterministic.

## ADR-006: Server-side access decisions

### Context
Hiding a control on a screen does not stop a typed URL or a direct request.

### Decision
ForecasterAccess decides whether the signed-in user may view or change a project or a forecaster page. Every forecaster component asks ForecasterAccess before it reads or writes. [Q8]

### Consequences
Positive: access is enforced on the server. Negative: every forecaster request asks Access. Security: a denied request returns no protected data.

### Alternatives Rejected
- Hide controls only on the screen: a direct request could still change data.
- Let each component keep its own access rules: the rules could disagree.

## ADR-007: Forecaster UI inside the existing shell

### Context
The forecaster screens join the existing application.

### Decision
ForecasterUI owns the forecaster screens. ExistingShell remains the shared frame. [Q6]

### Consequences
Positive: existing productivity screens keep their layout. Negative: the shared header must carry both sets of links. Security: ForecasterUI still relies on server access checks.

### Alternatives Rejected
- Each domain component owns its own screens: navigation would be inconsistent.
- Add forecaster screens to existing task screens: productivity screens would change.

## ADR-008: Settled interaction details

### Context
The Refined Mockups review left interaction details open.

### Decision
Settle those details as confirmed in Q7. [Q7]

### Consequences
Positive: later stages have one interaction rule for those details. Negative: none beyond the settled behaviour. Security: edited advisor text that contains personal data is refused.

### Alternatives Rejected
- Leave the details for implementation: later stages could interpret them differently.
- Redesign the forecaster screens: the approved screens would be reopened.

## Assumptions & Open Questions

None.
