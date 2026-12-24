# NFR Requirements Questions — u2-projects-baseline

## Q1. [Architect] What response-time target should Projects and Project baseline meet?

A. Projects and Project baseline return in under 1 second for 95 percent of requests on the local application, with about 50 projects.
B. Projects and Project baseline have no response-time target.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Projects and Project baseline return in under 1 second for 95 percent of requests on the local application, with about 50 projects.

## Q2. [Architect] How should project reads behave when the database fails?

A. Fail closed. Return 503 and no project data.
B. Return an empty projects list when the database fails.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Fail closed. Return 503 and no project data.

## Q3. [Architect] Which technology should this unit use?

A. Keep the existing Next.js, TypeScript, Prisma, and PostgreSQL stack.
B. Store projects in a separate database.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Keep the existing Next.js, TypeScript, Prisma, and PostgreSQL stack.
