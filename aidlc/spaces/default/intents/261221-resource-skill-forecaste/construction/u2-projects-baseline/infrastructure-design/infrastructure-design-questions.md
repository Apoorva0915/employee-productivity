# Infrastructure Design Questions — u2-projects-baseline

## Q1. [Architect] Where should projects and baseline run?

A. In the existing local Next.js application and the existing Docker Compose PostgreSQL.
B. In a new cloud environment for the project catalog.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. In the existing local Next.js application and the existing Docker Compose PostgreSQL.

## Q2. [Architect] How should project and baseline reads be watched?

A. Through the existing application logger, with no new monitoring service.
B. Through a new cloud metrics and alert service.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Through the existing application logger, with no new monitoring service.

## Q3. [Architect] How should the project seed be delivered?

A. On the existing local path: Prisma migrate, then `npm run db:seed-forecaster`, with secrets left in the local environment.
B. Through a new staging deployment before the local database is changed.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. On the existing local path: Prisma migrate, then `npm run db:seed-forecaster`, with secrets left in the local environment.
