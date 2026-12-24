# Infrastructure Design Questions — u4-tracker-report

## Q1. [Architect] Where should the submission tracker, the org report, and the CSV run?

A. In the existing local Next.js application and the existing Docker Compose PostgreSQL.
B. In a new cloud reporting service.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. In the existing local Next.js application and the existing Docker Compose PostgreSQL.

## Q2. [Architect] How should tracker, report, and CSV reads be watched?

A. Through the existing application logger, including elapsed milliseconds, with no new monitoring service.
B. Through a new cloud metrics and alert service.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Through the existing application logger, including elapsed milliseconds, with no new monitoring service.

## Q3. [Architect] How should this unit be delivered locally?

A. On the existing local path: start PostgreSQL, apply any pending Prisma migrations, run `npm test`, and start the local application. This unit adds no schema change and no new secret.
B. Through a new staging deployment before the local application is started.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. On the existing local path: start PostgreSQL, apply any pending Prisma migrations, run `npm test`, and start the local application. This unit adds no schema change and no new secret.
