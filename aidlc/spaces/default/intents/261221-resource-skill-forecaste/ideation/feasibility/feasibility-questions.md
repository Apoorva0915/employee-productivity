# Feasibility Questions

## Q1. [Architect] What existing systems must this integrate with?

The forecaster is to be added to the existing Employee Productivity Assistant. You also pointed to the separate Project Forecaster folder at `C:\Users\ApoorvaKesarwani\Desktop\Project%20Forecaster` as the behavior to match.

A. Integrate with the existing Employee Productivity Assistant, including its users, login, and database, and match the behavior of the Project Forecaster folder.
B. Integrate with the existing Employee Productivity Assistant only.
C. Run the Project Forecaster as a separate application beside the Employee Productivity Assistant.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Integrate with the existing Employee Productivity Assistant, including its users, login, and database, and match the behavior of the Project Forecaster folder.

## Q2. [Compliance] Are there regulatory or compliance requirements?

For example PCI, HIPAA, SOC 2, or data residency rules.

A. None.
B. The audit log must keep a record of every change and must not be editable.
C. Forecast notes and other free text must not contain personal data.
D. A named regulation applies.
E. Not yet defined.
X. Other (please specify)

[Answer]: X. Other (please specify): The audit log must keep a record of every change and must not be editable, and forecast notes and other free text must not contain personal data. No named regulation applies.

## Q3. [Architect] What is the current technology stack?

The Employee Productivity Assistant uses Next.js, React, TypeScript, Prisma, and PostgreSQL. The Project Forecaster folder uses React and a Java Spring Boot backend.

A. Build the forecaster in the existing Next.js, React, TypeScript, Prisma, and PostgreSQL application.
B. Bring the Java Spring Boot backend from the Project Forecaster folder into this project.
C. Not yet defined.
D. Not applicable.
E. Use a different stack.
X. Other (please specify)

[Answer]: A. Build the forecaster in the existing Next.js, React, TypeScript, Prisma, and PostgreSQL application.

## Q4. [Delivery] What are the budget and timeline constraints?

A. None.
B. Delivery is manual and local, using Docker Compose for PostgreSQL and the local development server.
C. There is a fixed deadline.
D. There is a fixed budget.
E. Not yet defined.
X. Other (please specify)

[Answer]: B. Delivery is manual and local, using Docker Compose for PostgreSQL and the local development server.

## Q5. [Delivery] Are there organisational blockers?

For example a change freeze or competing priorities.

A. None.
B. Existing productivity features must keep working while the forecaster is added.
C. There is a change freeze.
D. There are competing priorities.
E. Not yet defined.
X. Other (please specify)

[Answer]: B. Existing productivity features must keep working while the forecaster is added.

## Q6. [Architect] Which AI service should the advisor use?

The Project Forecaster advisor uses Claude through an Anthropic API key. This project currently uses Gemini for AI summaries, with AWS Bedrock as an optional fallback.

A. Use the Gemini integration already configured in this project.
B. Use Claude through an Anthropic API key, as the Project Forecaster does.
C. Use AWS Bedrock.
D. The advisor does not need an AI service.
E. Not yet defined.
X. Other (please specify)

[Answer]: A. Use the Gemini integration already configured in this project.

## Q7. [Architect] How should users sign in to the forecaster?

The Project Forecaster login returns a JWT. The Employee Productivity Assistant signs users in with its existing session cookie and has the roles employee, manager, and pilot_admin.

A. Use the existing Employee Productivity Assistant login and session, and add the Project Manager and Management personas alongside the existing roles.
B. Add a separate forecaster login that returns a JWT.
C. Keep only the Project Forecaster personas: Project Manager, Management, and System Admin.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Use the existing Employee Productivity Assistant login and session, and add the Project Manager and Management personas alongside the existing roles.

## Consolidated Summary Confirmation

- Q1: Integrate with the existing Employee Productivity Assistant, including its users, login, and database, and match the behavior of the Project Forecaster folder.
- Q2: The audit log must keep a record of every change and must not be editable, and forecast notes and other free text must not contain personal data. No named regulation applies.
- Q3: Build the forecaster in the existing Next.js, React, TypeScript, Prisma, and PostgreSQL application.
- Q4: Delivery is manual and local, using Docker Compose for PostgreSQL and the local development server.
- Q5: Existing productivity features must keep working while the forecaster is added.
- Q6: Use the Gemini integration already configured in this project for the advisor.
- Q7: Use the existing Employee Productivity Assistant login and session, and add the Project Manager and Management personas alongside the existing roles.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
