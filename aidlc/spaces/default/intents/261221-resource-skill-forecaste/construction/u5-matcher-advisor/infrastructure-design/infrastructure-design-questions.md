# Infrastructure Design Questions — u5-matcher-advisor

## Q1. [Architect] Where should the skill matcher and the advisor run?

A. In the existing local Next.js application and the existing Docker Compose PostgreSQL, using the Gemini integration already configured in this project.
B. In a new cloud matching service and a new advisor model.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. In the existing local Next.js application and the existing Docker Compose PostgreSQL, using the Gemini integration already configured in this project.

## Q2. [Architect] How should matcher and advisor work be watched?

A. Through the existing application logger, including elapsed milliseconds, plus the insert-only AI log, with no new monitoring service.
B. Through a new cloud metrics and alert service.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Through the existing application logger, including elapsed milliseconds, plus the insert-only AI log, with no new monitoring service.

## Q3. [Architect] How should this unit be delivered locally?

A. On the existing local path: start PostgreSQL, back up the database, apply Prisma migrations for advisor runs, decisions, and the AI log, keep GEMINI_API_KEY in the local environment, run `npm test`, and start the local application.
B. Through a new staging deployment before the local database is changed.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. On the existing local path: start PostgreSQL, back up the database, apply Prisma migrations for advisor runs, decisions, and the AI log, keep GEMINI_API_KEY in the local environment, run `npm test`, and start the local application.
