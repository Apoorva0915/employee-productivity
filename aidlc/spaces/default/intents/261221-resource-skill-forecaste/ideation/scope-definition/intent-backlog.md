# Intent Backlog

This backlog follows `intent-statement.md`, `feasibility-assessment.md`, and `constraint-register.md`.

Priorities use MoSCoW. Every item below is Must because every forecaster feature listed in the approved intent is must-have. [Q2]

The order follows dependency-first sequencing. [Q4]

| Order | Proto-unit | Capability | Priority | Depends on | Source |
|---|---|---|---|---|---|
| 1 | Access and personas | Login and persona menus through the existing login and session. Existing roles remain. Project Manager and Management are added, and pilot_admin acts as System Admin. | Must | None | [Q1] [Q3] [Q7] |
| 2 | Projects and baseline | View projects and baseline headcount provided in advance. | Must | Access and personas | [Q1] [Q3] [Q8] |
| 3 | Monthly forecasting | Forecast rows, notes, submission, and revision. | Must | Projects and baseline | [Q1] [Q3] |
| 4 | Audit log | Record persona changes and forecast changes in the audit log. | Must | Access and personas; monthly forecasting | [Q1] [Q3] |
| 5 | Submission tracker and org report | Submission tracker, org-wide report, and CSV export, based on submitted forecasts. | Must | Monthly forecasting | [Q1] [Q3] |
| 6 | Skill matcher and AI advisor | Match released people to demand with Redeploy, Reskill, Hire, or Unclassified labels. Draft a reskill-versus-hire recommendation that Management can edit, accept, or reject. | Must | Submission tracker and org report | [Q2] [Q3] [Q6] |
| 7 | User persona management | Admins change user personas. | Must | Access and personas; audit log | [Q1] [Q3] |
| 8 | Existing productivity features | Keep tasks, reminders, digests, summaries, and manager-to-reportee relationships available. | Must | None | [Q1] |

## Assumptions & Open Questions

None.
