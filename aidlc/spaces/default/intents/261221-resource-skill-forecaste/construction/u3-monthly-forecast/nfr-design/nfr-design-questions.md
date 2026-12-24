# NFR Design Questions — u3-monthly-forecast

## Q1. [Architect] Where should forecast authorization be enforced?

A. Every forecast route checks project activity first, then calls the existing access module before reading or changing a forecast.
B. Each route checks the persona itself.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Every forecast route checks project activity first, then calls the existing access module before reading or changing a forecast.

## Q2. [Architect] Should forecast months be cached?

A. Do not cache forecast months. Each request reads the current draft or submitted version from PostgreSQL.
B. Cache a forecast month for five minutes.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Do not cache forecast months. Each request reads the current draft or submitted version from PostgreSQL.

## Q3. [Architect] How should forecast failures be observed?

A. Structured entries from the existing application logger, with no new monitoring service.
B. A new external monitoring service.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Structured entries from the existing application logger, with no new monitoring service.
