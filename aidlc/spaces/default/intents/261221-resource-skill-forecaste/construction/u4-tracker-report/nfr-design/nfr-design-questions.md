# NFR Design Questions — u4-tracker-report

## Q1. [Architect] Where should tracker, report, and CSV authorization be enforced?

The submission tracker, the org report, and the CSV export are org-wide. A Project Manager, a signed-in user with no forecaster persona, and an unauthenticated caller must receive no data.

A. Every tracker, report, and CSV route checks the existing session, then calls the existing access module before returning any data.
B. Each route checks the persona itself.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Every tracker, report, and CSV route checks the existing session, then calls the existing access module before returning any data.

## Q2. [Architect] Should tracker, report, and CSV results be cached?

The tracker, the org report, and the CSV must show the latest submitted forecasts. A cached report could count a draft or an older submitted version.

A. Do not cache the tracker, the org report, or the CSV. Each request reads current active projects, month status, and the latest submitted forecasts from PostgreSQL.
B. Cache the org report for five minutes.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Do not cache the tracker, the org report, or the CSV. Each request reads current active projects, month status, and the latest submitted forecasts from PostgreSQL.

## Q3. [Architect] How should tracker, report, and CSV failures be observed?

The org report, the tracker, and the CSV have a two-second target. Failures and over-budget reads need to be visible without a new monitoring service.

A. Structured entries from the existing application logger, including elapsed milliseconds, with no new monitoring service.
B. A new external monitoring service.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Structured entries from the existing application logger, including elapsed milliseconds, with no new monitoring service.
