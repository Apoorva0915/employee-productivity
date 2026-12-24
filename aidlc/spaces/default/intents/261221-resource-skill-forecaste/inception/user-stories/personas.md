# Personas

These personas follow `requirements.md` and the existing users described in `business-overview.md`. [Q1]

## P1. Project Manager

- **Role:** An existing employee or manager who also holds the Project Manager forecaster persona. The existing role stays unchanged.
- **Goals:** See owned projects and their baseline headcount. Record monthly headcount changes by technology and role. Submit and revise a forecast month.
- **Pain points:** There is no single place to record monthly headcount changes, and another Project Manager's projects should stay out of reach.
- **Context:** Lands on Projects after sign-in. Can view and edit only owned projects. Keeps Tasks, Daily summary, and Weekly summary.
- **Priority:** 1

## P2. Management

- **Role:** An existing employee or manager who also holds the Management forecaster persona.
- **Goals:** See which projects have submitted, review the org-wide report, export CSV, and review the skill matcher and AI advisor.
- **Pain points:** No org-wide view of monthly headcount changes.
- **Context:** Lands on Org report. Can view every project and edit none of the forecasts. Keeps the existing productivity features.
- **Priority:** 2

## P3. System Admin

- **Role:** The existing pilot_admin, acting as the forecaster System Admin. Users & roles cannot assign Project Manager or Management to a pilot_admin. [Q6]
- **Goals:** Manage forecaster personas, reassign project ownership, review the audit log and AI log, and correct any project's forecast.
- **Pain points:** Persona changes and forecast changes need a record that cannot be edited.
- **Context:** Lands on Users & roles. Can view and edit every project. Keeps the existing Admin page and productivity features.
- **Priority:** 3

## P4. Employee

- **Role:** Existing employee with no forecaster persona.
- **Goals:** Keep using tasks, reminders, and daily and weekly summaries.
- **Pain points:** A new forecaster should not take away the productivity features they already use.
- **Context:** Lands on Tasks. Sees no forecaster links. A System Admin can later assign Project Manager or Management beside the employee role.
- **Priority:** 4

## P5. Manager

- **Role:** Existing manager with no forecaster persona.
- **Goals:** Keep viewing linked reportees' tasks, reminders, and summaries.
- **Pain points:** The existing manager-to-reportee access should stay as it is.
- **Context:** Lands on Tasks. Sees no forecaster links unless a forecaster persona is assigned.
- **Priority:** 5

## Relationships

A Project Manager submits forecasts for owned projects. Management reads those submitted forecasts across the organisation. A System Admin manages personas and ownership and can edit any project's forecast. Employees and managers without a forecaster persona continue to use the existing productivity features.
