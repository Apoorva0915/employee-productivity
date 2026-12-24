# Scope Document

## Upstream Context

This scope follows `intent-statement.md`, `feasibility-assessment.md`, and `constraint-register.md`.

## In Scope

- Login and persona menus, using the existing Employee Productivity Assistant login and session. [Q1] [Q7]
- Existing users keep their employee, manager, and pilot_admin roles. Project Manager and Management are added as personas, and the existing pilot_admin acts as the forecaster System Admin. [Q7]
- Projects and baseline headcount. Projects and their baselines are provided in advance, and users view them without creating projects, matching the Project Forecaster folder. [Q1] [Q8]
- Monthly forecast rows, notes, submission, and revision. [Q1]
- The submission tracker, and the org-wide report with its CSV export. [Q1]
- The skill matcher, which pairs released people with demand by role, technology, and skills and labels each pair Redeploy, Reskill, Hire, or Unclassified. [Q2] [Q6]
- The AI advisor, which drafts a reskill-versus-hire recommendation that Management can edit, accept, or reject. The draft is not used until it is accepted. [Q2] [Q6]
- User persona management and the audit log. [Q1]
- The existing productivity features remain available: tasks, reminders, digests, summaries, and manager-to-reportee relationships. [Q1]

## Out of Scope

- Creating projects in the application. Projects and their baselines are provided in advance. [Q8]
- Replacing the existing employee and manager roles with the forecaster personas. [Q7]
- A separate forecaster login. [Q7]

## Priority

Every forecaster feature listed in the approved intent is must-have, including the AI advisor and skill matcher. [Q2]

## Dependencies

Login and persona menus come first. Projects and baseline headcount come before monthly forecasts. Submitted forecasts feed the submission tracker and org report. The advisor and skill matcher use submitted forecast data. Persona changes and forecast changes are recorded in the audit log. [Q3]

## Sequencing

Dependency-first: capabilities are built in the order required by their dependencies. [Q4]

## Deadlines

Delivery is manual and local, and no capability has a fixed deadline. [Q5]

## Value Stream

1. A user signs in and sees the menus for their persona. [Q3] [Q7]
2. The user opens a project and views its baseline headcount. [Q3] [Q8]
3. A Project Manager records monthly forecast changes, adds notes, submits the month, and can revise it. [Q1] [Q3]
4. Management reviews submission status and the org-wide report, and exports the report as CSV. [Q1] [Q3]
5. The skill matcher pairs released people with demand, and the AI advisor drafts a recommendation for Management to review. [Q3] [Q6]
6. The System Admin manages personas, and changes are recorded in the audit log. [Q1] [Q3]

## Assumptions & Open Questions

None.
