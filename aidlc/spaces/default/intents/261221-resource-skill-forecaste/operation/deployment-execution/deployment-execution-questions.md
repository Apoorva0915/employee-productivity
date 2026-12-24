# Deployment Execution Questions

## Q1. [Pipeline] Are the pre-deployment checks passing?

PostgreSQL is running and accepting connections. All 7 migrations are applied. The production build output is present. Port 3000 is free.

A. Yes. Database, migrations, and the production build are ready for a local start.
B. No. Stop and repair the failing check first.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. Yes. Database, migrations, and the production build are ready for a local start.

## Q2. [Pipeline] Are database migrations required for this local release?

`npm run db:migrate` reported 7 migrations found and none pending.

A. No pending migration. Do not take a new backup for this start. Keep the existing volume.
B. Apply pending migrations after a new backup.
C. Use `npm run db:push` instead of migrations.
X. Other (please specify)

[Answer]: A. No pending migration. Do not take a new backup for this start. Keep the existing volume.

## Q3. [Pipeline] Are the dependent services available and healthy?

The only required local service is Compose PostgreSQL. Gemini is optional for matcher, tracker, and report.

A. Yes. PostgreSQL is healthy. The local Next.js process can start against it.
B. Wait until a staging database is available.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. Yes. PostgreSQL is healthy. The local Next.js process can start against it.

## Q4. [Pipeline] What is the deployment window?

Delivery is manual and local. There is no production freeze window.

A. Start the local production-style server now, then run the health and login smoke checks.
B. Wait for a weekday business-hours window.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. Start the local production-style server now, then run the health and login smoke checks.
