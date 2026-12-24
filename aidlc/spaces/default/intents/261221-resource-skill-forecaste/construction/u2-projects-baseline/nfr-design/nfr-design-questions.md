# NFR Design Questions — u2-projects-baseline

## Q1. [Architect] Where should project authorization be enforced?

A. Every projects, baseline, and technology route calls the existing access module before returning project data.
B. Each route checks the persona itself.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Every projects, baseline, and technology route calls the existing access module before returning project data.

## Q2. [Architect] Should project reads be cached?

A. Do not cache projects or baselines. Each request reads them from PostgreSQL.
B. Cache the projects list for five minutes.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Do not cache projects or baselines. Each request reads them from PostgreSQL.

## Q3. [Architect] How should project failures be observed?

A. Structured entries from the existing application logger, with no new monitoring service.
B. A new external monitoring service.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Structured entries from the existing application logger, with no new monitoring service.
