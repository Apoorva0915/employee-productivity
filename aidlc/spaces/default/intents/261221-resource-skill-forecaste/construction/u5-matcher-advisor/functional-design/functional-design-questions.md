# Functional Design Questions — u5-matcher-advisor

## Q1. [Architect] How does the matcher turn a forecast row whose change is not 1 into people?

A. Each unit of the absolute change is one person. Demand is walked in month, project, role, technology, and row-id order, and every demanded person on a row is paired before the next row. Pairings that share the same demand, label, source, effort, and difficulty are shown with their combined quantity.
B. Each forecast row is one pairing, and the quantity is the row's change.
C. The matcher pairs only rows whose change is exactly 1 or -1.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Each unit of the absolute change is one person. Demand is walked in month, project, role, technology, and row-id order, and every demanded person on a row is paired before the next row. Pairings that share the same demand, label, source, effort, and difficulty are shown with their combined quantity.

## Q2. [Architect] What happens when a decision is sent for an advisor run that is already accepted, accepted with edits, or rejected?

A. The later decision is refused with 409, and the first decision stays.
B. The later decision replaces the first decision.
C. The later decision is stored as a second decision on the same run.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. The later decision is refused with 409, and the first decision stays.

## Q3. [Architect] Which advisor rate limit applies when the requirements assumption and the approved stories, mockup, and contract disagree?

A. A user can start at most 5 advisor runs in 10 minutes. The sixth run is refused, and the matcher stays usable.
B. A user can start at most 10 advisor runs in one hour.
C. There is no advisor rate limit.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. A user can start at most 5 advisor runs in 10 minutes. The sixth run is refused, and the matcher stays usable.
