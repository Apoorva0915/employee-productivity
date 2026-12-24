# Infrastructure Design Questions — u1-access-personas

## Q1. [Architect] Where should access and personas run?

A. In the existing local Next.js application and the existing Docker Compose PostgreSQL.
B. In a new cloud environment for the forecaster.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. In the existing local Next.js application and the existing Docker Compose PostgreSQL.

## Q2. [Architect] How should the demo-seed password be supplied?

A. From the local environment variable FORECASTER_DEMO_PASSWORD, which is not committed.
B. Hardcoded in the seed command.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. From the local environment variable FORECASTER_DEMO_PASSWORD, which is not committed.
