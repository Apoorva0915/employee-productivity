# NFR Design Questions — u5-matcher-advisor

## Q1. [Architect] Where should matcher and advisor authorization be enforced?

The matcher and the advisor are org-wide. A Project Manager, a signed-in user with no forecaster persona, and an unauthenticated caller must receive no data.

A. Every matcher and advisor route checks the existing session, then calls `authorizePage(userId, "advisor")` before returning any data.
B. Each route checks the persona itself.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Every matcher and advisor route checks the existing session, then calls `authorizePage(userId, "advisor")` before returning any data.

## Q2. [Architect] Should matcher results or advisor runs be cached?

The matcher must use the latest submitted forecasts of active projects. A cached matcher result could count a draft or an older submitted version. An advisor run must use the matcher result from the same request.

A. Do not cache the matcher result or an advisor run. Each matcher request reads current active projects and the latest submitted forecasts from PostgreSQL, then matches in process.
B. Cache the matcher result for five minutes.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Do not cache the matcher result or an advisor run. Each matcher request reads current active projects and the latest submitted forecasts from PostgreSQL, then matches in process.

## Q3. [Architect] How should matcher and advisor failures be observed?

The matcher has a two-second target. The advisor has a 30-second unavailable target. Failures and over-budget reads need to be visible without a new monitoring service.

A. Structured entries from the existing application logger, including elapsed milliseconds, with no new monitoring service.
B. A new external monitoring service.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Structured entries from the existing application logger, including elapsed milliseconds, with no new monitoring service.
