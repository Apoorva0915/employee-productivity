# Deployment Pipeline Questions

## Q1. [Pipeline] Which deployment strategy should the local release use?

There is one Next.js process and one local PostgreSQL database. There is no load balancer and no second environment.

A. Recreate: stop the local application, check out the commit that passed the CI gates, apply migrations, and start the application again.
B. Blue/green, with two local application copies and a traffic switch.
C. Canary, sending a small share of local traffic to the new build.
X. Other (please specify)

[Answer]: A. Recreate: stop the local application, check out the commit that passed the CI gates, apply migrations, and start the application again.

## Q2. [Pipeline] How should a release move between environments?

Delivery is manual and local. The repository has no staging or production environment.

A. Local only. After the CI gates pass, the same commit is started on the local machine. There is no staging or production promotion.
B. Promote from local to staging, then to production.
C. Deploy every merge on `main` to a shared staging server.
X. Other (please specify)

[Answer]: A. Local only. After the CI gates pass, the same commit is started on the local machine. There is no staging or production promotion.

## Q3. [Pipeline] Who approves a release before it starts?

There is no production environment. One person does this integration with AI assistance.

A. The person doing the local delivery starts the application after the type check, tests, and production build succeed. No separate production approval exists.
B. A tech lead and a product owner must both approve before any start.
C. Every commit on `main` starts automatically with no check.
X. Other (please specify)

[Answer]: A. The person doing the local delivery starts the application after the type check, tests, and production build succeed. No separate production approval exists.

## Q4. [Pipeline] How should a failed local release be rolled back?

Team practice is a manual return to an earlier commit and a locally restored database. No automated rollback path exists.

A. Stop the application, check out the earlier commit, and start it again. Restore the named database backup only when the database itself must return. Do not wipe the Compose volume unless that backup file exists.
B. Automatically redeploy the previous container image.
C. Leave the failed build running and fix forward only.
X. Other (please specify)

[Answer]: A. Stop the application, check out the earlier commit, and start it again. Restore the named database backup only when the database itself must return. Do not wipe the Compose volume unless that backup file exists.

## Q5. [Pipeline] Which feature-flag service should gate incomplete work?

The application has no feature-flag service. Incomplete work stays off `main` until the pull request is ready.

A. No feature-flag service. Incomplete work does not reach `main`.
B. AWS AppConfig.
C. CloudWatch Evidently.
X. Other (please specify)

[Answer]: A. No feature-flag service. Incomplete work does not reach `main`.
