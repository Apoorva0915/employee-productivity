# Functional Design Questions — u3-monthly-forecast

## Q1. [Architect] When is a draft stored for a month that is not started?

A. Opening the month shows an empty draft view and stores nothing. The first successful write creates the draft. A failed write stores nothing.
B. Opening the month stores an empty draft immediately.
C. A month stays not started until it is submitted, even after rows are saved.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Opening the month shows an empty draft view and stores nothing. The first successful write creates the draft. A failed write stores nothing.

## Q2. [Architect] What does a role tile use for this month's change when a revision draft exists?

A. The forecast month shows the draft, so this month's change is the draft's change. The org report keeps using the latest submitted version until the revision is submitted.
B. The forecast month keeps showing the submitted version until the revision is submitted.
C. Role tiles ignore the draft and always show the submitted change.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. The forecast month shows the draft, so this month's change is the draft's change. The org report keeps using the latest submitted version until the revision is submitted.

## Q3. [Architect] What happens when the same draft is submitted twice?

A. The second submit returns the already submitted month and does not create a second submitted version. A submit based on an older revision is refused and keeps the saved draft.
B. The second submit creates another submitted version.
C. The second submit always returns 409, even when the revision matches.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. The second submit returns the already submitted month and does not create a second submitted version. A submit based on an older revision is refused and keeps the saved draft.

## Q4. [Architect] What may the skills field contain?

A. Skills may be empty. Skills longer than 500 characters are refused and nothing is stored. An email address or a run of 10 digits is refused. Ordinary skills text is accepted and shown unchanged.
B. Skills are required on every row.
C. Skills have no length limit.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. Skills may be empty. Skills longer than 500 characters are refused and nothing is stored. An email address or a run of 10 digits is refused. Ordinary skills text is accepted and shown unchanged.
