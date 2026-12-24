# RAID Log

## Risks

| ID | Risk | Mitigation | Source |
|---|---|---|---|
| R-1 | New personas could change access for existing employees, managers, or admins. | Add the Project Manager and Management personas alongside the existing roles, and keep existing productivity features working. | [Q7] [Q5] |
| R-2 | The advisor cannot produce a draft when the Gemini service is unavailable. | Use the Gemini integration already configured in this project, and treat service availability as a dependency. | [Q6] |
| R-3 | Audit history could be altered after it is written. | Keep a record of every change in an audit log that cannot be edited. | [Q2] |
| R-4 | Free text in forecast notes could contain personal data. | Keep personal data out of forecast notes and other free text. | [Q2] |

## Assumptions

| ID | Assumption | Source |
|---|---|---|
| A-1 | The existing application's users, login, and database can support the forecaster. | [Q1] |
| A-2 | The configured Gemini integration can serve the advisor. | [Q6] |

## Issues

| ID | Issue | Source |
|---|---|---|
| I-1 | No open issue was identified in the feasibility answers. | [Q1] [Q2] [Q3] [Q4] [Q5] [Q6] [Q7] |

## Dependencies

| ID | Dependency | Source |
|---|---|---|
| D-1 | Existing Employee Productivity Assistant users, login, and database. | [Q1] [Q7] |
| D-2 | Behavior of the Project Forecaster folder. | [Q1] |
| D-3 | Gemini integration already configured in this project. | [Q6] |
| D-4 | Local PostgreSQL through Docker Compose and the local development server. | [Q4] |

## Assumptions & Open Questions

None.
