# Discovered Rules

Standing hard constraints for this project, confirmed by interview Q6. The first two mandated rules are already affirmed in `aidlc/spaces/default/memory/project.md`. The remaining rules are the approved forecaster constraints, recorded alongside those existing Prettier and lint rules. Soft conventions stay in `team-practices.md`.

## Mandated

- ALWAYS format TypeScript and JavaScript with Prettier before merge once Prettier is configured in the repo
- ALWAYS keep `next lint` green before merge once CI exists
- ALWAYS keep the existing productivity features working while the forecaster is added
- ALWAYS build the forecaster inside the existing Employee Productivity Assistant, reusing its users, login, session, and database
- ALWAYS deliver the application manually and locally, using Docker Compose for PostgreSQL and the local development server
- ALWAYS record every change in an audit log that cannot be edited

## Forbidden

- NEVER put personal data in forecast notes or other free text
- NEVER replace the existing employee and manager roles with forecaster personas
- NEVER add a separate forecaster login
