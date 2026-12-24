# Constraint Register

## Technical Constraints

| ID | Constraint | Source |
|---|---|---|
| TC-1 | The forecaster integrates with the existing Employee Productivity Assistant, including its users, login, and database. | [Q1] |
| TC-2 | The forecaster matches the behavior of the Project Forecaster folder. | [Q1] |
| TC-3 | The forecaster is built in the existing Next.js, React, TypeScript, Prisma, and PostgreSQL application. | [Q3] |
| TC-4 | The advisor uses the Gemini integration already configured in this project. | [Q6] |
| TC-5 | Sign-in uses the existing Employee Productivity Assistant login and session, with the Project Manager and Management personas added alongside the existing roles. | [Q7] |
| TC-6 | Existing productivity features must keep working while the forecaster is added. | [Q5] |

## Organisational Constraints

| ID | Constraint | Source |
|---|---|---|
| OC-1 | Delivery is manual and local, using Docker Compose for PostgreSQL and the local development server. | [Q4] |

## Regulatory and Compliance Constraints

| ID | Constraint | Source |
|---|---|---|
| RC-1 | The audit log must keep a record of every change and must not be editable. | [Q2] |
| RC-2 | Forecast notes and other free text must not contain personal data. | [Q2] |
| RC-3 | No named regulation applies. | [Q2] |

## Assumptions & Open Questions

None.
