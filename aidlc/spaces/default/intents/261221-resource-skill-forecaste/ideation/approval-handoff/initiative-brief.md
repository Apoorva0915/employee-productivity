# Initiative Brief

## Upstream Context

This brief combines `intent-statement.md`, `stakeholder-map.md`, `scope-document.md`, `intent-backlog.md`, `feasibility-assessment.md`, `constraint-register.md`, `team-assessment.md`, and `wireframes.md`.

## Intent and Problem Statement

The organisation lacks one place where Project Managers record monthly headcount changes by technology and role, and where Management can see an org-wide view. This initiative integrates the resource and skill forecaster into the existing Employee Productivity Assistant.

The customers are internal users:
- Project Managers submit monthly forecasts.
- Management views the org-wide report and its CSV export.
- Admins manage user personas and review the audit log.
- Existing employees and managers continue to use tasks, reminders, and summaries.

The person requesting this integration decides scope, priority, and approval.

## Market Validation Summary

Market Research was skipped because the forecaster is an internal tool for internal Project Managers, Management, and Admins. The investment rests on the internal need recorded in the intent: one place for monthly headcount changes and an org-wide view. [Q5]

## Feasibility and Risk Highlights

Integrating the forecaster into the existing application, using its users, login, and database, is feasible. The forecaster matches the behavior of the Project Forecaster folder. The advisor uses the Gemini integration already configured in this project. Delivery is manual and local.

The audit log must record every change and cannot be edited. Forecast notes and other free text must not contain personal data.

| Risk | Mitigation |
|---|---|
| New personas could change access for existing employees, managers, or admins. | Add Project Manager and Management alongside the existing roles, and keep existing productivity features working. |
| The advisor cannot produce a draft when Gemini is unavailable. | Use the configured Gemini integration, and treat its availability as a dependency. |
| Audit history could be altered after it is written. | Record every change in an audit log that cannot be edited. |
| Free text could contain personal data. | Keep personal data out of forecast notes and other free text. |

Open findings from the Rough Mockups review are carried into the handoff so later stages can resolve them. [Q2]

| ID | Open finding | Later-stage resolution |
|---|---|---|
| R-01 | The advisor title includes "P1 · later phase", although the advisor and matcher are must-have for the first version. | Remove the "later phase" wording so the advisor and matcher stay in the first version. |
| R-02 | A Project Manager who owns projects cannot change persona until the projects are reassigned, and no screen shows reassignment. | Define how project ownership is reassigned, or state that reassignment happens outside the application. |
| R-03 | The org report and advisor use "Review", while the agreed matcher labels are Redeploy, Reskill, Hire, and Unclassified. | Use the four agreed labels consistently. |
| R-04 | The rule against personal data is shown only on the month note, while the skills field and the editable advisor draft also accept free text. | Apply the personal-data rule to all free text. |
| R-05 | The Developer total on the forecast month screen does not match its stated change. | Make the role totals consistent and clear about whether earlier months are included. |

## Scope Boundary

### In scope

- Login and persona menus through the existing login and session.
- Existing employee, manager, and pilot_admin roles remain. Project Manager and Management are added, and pilot_admin acts as the forecaster System Admin.
- Viewing projects and baseline headcount that are provided in advance.
- Monthly forecast rows, notes, submission, and revision.
- Submission tracker, org-wide report, and CSV export.
- Skill matcher that pairs released people with demand and labels each pair Redeploy, Reskill, Hire, or Unclassified.
- AI advisor that drafts a reskill-versus-hire recommendation Management can edit, accept, or reject. The draft is not used until accepted.
- User persona management and the audit log.
- Existing productivity features: tasks, reminders, digests, summaries, and manager-to-reportee relationships.

### Out of scope

- Creating projects in the application.
- Replacing existing employee and manager roles with forecaster personas.
- A separate forecaster login.

Every forecaster feature is must-have, including the AI advisor and skill matcher. Work follows dependency order: access and personas, projects and baseline, monthly forecasting, audit log, submission tracker and org report, skill matcher and AI advisor, and user persona management.

## Concept Visuals

The approved wireframes in `wireframes.md` cover:
- The existing sign-in.
- Projects and the project baseline.
- The forecast month, including submitted, read-only, and Add people states.
- The submission tracker.
- The org report with CSV export.
- The Reskill vs hire advisor with matcher output and recommendation review.
- Users & roles.
- The Audit & AI log.
- Access denied.

The shared layout has a top bar with the forecast window and signed-in persona, and a left menu that shows existing productivity links together with the forecaster links the persona can open. A Project Manager lands on Projects, Management lands on the Org report, and the System Admin lands on Users & roles. The screens target desktop browsers and WCAG 2.1 AA.

The mockups reflect the shared vision, subject to the open findings carried forward. [Q4]

## Team Plan

You are the only person working on this integration, with AI assistance, alongside the existing application. You work through the backlog in dependency order. There is no fixed deadline, no competing initiative, and no external partner. You are committed to this integration with AI assistance, using local delivery. [Q3] [Q6]

## Go/No-Go Recommendation

**Go.** Proceed to Inception with the approved ideation decisions. The approved intent and scope reflect the shared agreement, the risks are acknowledged with mitigations or carried forward, and the resources and team are committed. [Q1] [Q7]

## Assumptions & Open Questions

None.
