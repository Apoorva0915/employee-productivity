# Infrastructure Design Questions — u3-monthly-forecast

## Q1. [Architect] Where should monthly forecasting run?

A. In the existing local Next.js application and the existing Docker Compose PostgreSQL.
B. In a new cloud environment for forecast writes.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. In the existing local Next.js application and the existing Docker Compose PostgreSQL.

## Q2. [Architect] How should forecast reads and writes be watched?

A. Through the existing application logger, with no new monitoring service.
B. Through a new cloud metrics and alert service.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Through the existing application logger, with no new monitoring service.

## Q3. [Architect] How should the forecast schema and demo submission be delivered?

A. On the existing local path: back up the database, apply Prisma migrations, then `npm run db:seed-forecaster` when the demo password is set, with secrets left in the local environment.
B. Through a new staging deployment before the local database is changed.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. On the existing local path: back up the database, apply Prisma migrations, then `npm run db:seed-forecaster` when the demo password is set, with secrets left in the local environment.
