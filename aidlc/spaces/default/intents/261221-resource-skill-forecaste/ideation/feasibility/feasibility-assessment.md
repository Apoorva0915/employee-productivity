# Feasibility Assessment

## Technical Viability

This assessment uses the approved `intent-statement.md`, which describes integrating the resource and skill forecaster into the existing Employee Productivity Assistant and includes the AI advisor and the skill matcher in the first version.

Integrating the resource and skill forecaster into the existing Employee Productivity Assistant is feasible. The work uses the existing application's users, login, and database, and it matches the behavior of the Project Forecaster folder. [Q1]

The forecaster is built in the existing Next.js, React, TypeScript, Prisma, and PostgreSQL application. [Q3]

Users sign in through the existing Employee Productivity Assistant login and session. The Project Manager and Management personas are added alongside the existing roles. [Q7]

The advisor uses the Gemini integration already configured in this project. [Q6]

Existing productivity features must keep working while the forecaster is added. [Q5]

## Delivery

Delivery is manual and local, using Docker Compose for PostgreSQL and the local development server. [Q4]

## Compliance

The audit log must keep a record of every change and must not be editable. Forecast notes and other free text must not contain personal data. No named regulation applies. [Q2]

## Risk Analysis

- Adding Project Manager and Management personas alongside the existing roles can affect which menus and data existing users see if access rules are not kept separate. [Q7] [Q5]
- The advisor depends on the Gemini integration, so an unavailable Gemini service can prevent an advisor draft from being produced. [Q6]
- An audit log that can be changed would fail the requirement that it records every change and cannot be edited. [Q2]
- Changes to the shared users, login, or database could interrupt the existing productivity features. [Q1] [Q5]

## Assumptions & Open Questions

None.
