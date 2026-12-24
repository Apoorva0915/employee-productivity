# NFR Design Questions — u1-access-personas

## Q1. [Architect] Where should access decisions be enforced?

A. In one in-process access module that every forecaster route and page calls.
B. Separately inside each forecaster route.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. In one in-process access module that every forecaster route and page calls.

## Q2. [Architect] How should the audit trail stay insert-only?

A. The access module exposes only append, and a database trigger refuses update and delete.
B. The application only avoids update and delete, with no database refusal.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. The access module exposes only append, and a database trigger refuses update and delete.

## Q3. [Architect] How should access failures be observed?

A. Structured entries from the existing application logger, with no new monitoring service.
B. A new external monitoring service.
C. Not yet defined.
D. Not applicable.
X. Other (please specify)

[Answer]: A. Structured entries from the existing application logger, with no new monitoring service.
