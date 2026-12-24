# Performance Validation Questions

## Q1. [Quality] What are the expected traffic patterns?

`scalability-requirements` and `scalability-design` size the local application for about 50 projects, about 100 users, three window months, and about 10 rows per project-month. Delivery is one local Next.js process. There is no production traffic.

A. Local interactive use at that reference volume. Validate with the approved 20-sample p95 checks, plus live health and login samples on the running local server.
B. A 30-minute production peak load test with hundreds of concurrent users.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. Local interactive use at that reference volume. Validate with the approved 20-sample p95 checks, plus live health and login samples on the running local server.

## Q2. [Quality] What are the target latency percentiles?

`performance-requirements` set p95 targets: access under 500 milliseconds; Users & roles, Audit & AI log, projects, forecast, tracker, report, CSV, and matcher under 1 or 2 seconds as specified. No p50 or p99 target was approved.

A. Use the approved p95 targets. p95 of 20 samples is the 19th sorted value.
B. Add p99 targets of half the p95 budgets.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. Use the approved p95 targets. p95 of 20 samples is the 19th sorted value.

## Q3. [Quality] What throughput must the system sustain?

No requests-per-second target was approved. The capacity target is the reference volume in `scalability-requirements`.

A. Sustain the approved latency targets at the reference volume. Do not invent an RPS target.
B. Require 100 requests per second on every route.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. Sustain the approved latency targets at the reference volume. Do not invent an RPS target.

## Q4. [Quality] Where are the likely bottlenecks?

`performance-design` keeps reads in-process against PostgreSQL. The org report includes the registered matcher inside its 2-second budget. The advisor waits on Gemini with a 30-second timeout.

A. PostgreSQL reads, the matcher on the report path, and the Gemini advisor call.
B. A separate reporting microservice and a CDN.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. PostgreSQL reads, the matcher on the report path, and the Gemini advisor call.
