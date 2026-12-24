# NFR Requirements Questions — u3-monthly-forecast

## Q1. [Architect] What response-time target should the forecast month meet?

A. Opening or saving a forecast month returns in under 1 second for 95 percent of requests on the local application, with about 50 projects and about 10 rows per month.
B. The forecast month has no response-time target.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Opening or saving a forecast month returns in under 1 second for 95 percent of requests on the local application, with about 50 projects and about 10 rows per month.

## Q2. [Architect] How should a forecast read or write behave when the database fails?

A. Fail closed. A read returns 503 and no forecast data. A write returns 503, leaves the previously saved draft unchanged, and writes no audit entry.
B. Return an empty forecast month when the database fails.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Fail closed. A read returns 503 and no forecast data. A write returns 503, leaves the previously saved draft unchanged, and writes no audit entry.

## Q3. [Architect] Which technology should this unit use?

A. Keep the existing Next.js, TypeScript, Prisma, and PostgreSQL stack.
B. Store forecasts in a separate database.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Keep the existing Next.js, TypeScript, Prisma, and PostgreSQL stack.
