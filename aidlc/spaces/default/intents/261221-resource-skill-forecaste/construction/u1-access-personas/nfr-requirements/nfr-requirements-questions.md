# NFR Requirements Questions — u1-access-personas

## Q1. [Architect] What response-time target should access decisions meet?

A. Access decisions return in under 500 milliseconds for 95 percent of requests on the local application.
B. Access decisions have no response-time target.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Access decisions return in under 500 milliseconds for 95 percent of requests on the local application.

## Q2. [Architect] How should access remain available when the database fails?

A. Fail closed. Return 503 and do not grant access.
B. Allow the request when the database fails.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Fail closed. Return 503 and do not grant access.

## Q3. [Architect] Which technology should this unit use?

A. Keep the existing Next.js, TypeScript, Prisma, and PostgreSQL stack.
B. Add a separate access service.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Keep the existing Next.js, TypeScript, Prisma, and PostgreSQL stack.
