# Functional Design Questions — u4-tracker-report

## Q1. [Architect] What does the org report show when the skill matcher is not registered yet?

A. The report still loads. Every addition in the filtered demand is Unclassified, and Redeploy, Reskill, Hire, and Unclassified add up to those additions. After the matcher is registered, a matcher failure returns 503 and no report data.
B. The report returns 503 until the skill matcher is registered.
C. The hire-versus-reskill signal is omitted until the skill matcher is registered.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. The report still loads. Every addition in the filtered demand is Unclassified, and Redeploy, Reskill, Hire, and Unclassified add up to those additions. After the matcher is registered, a matcher failure returns 503 and no report data.

## Q2. [Architect] Which month does Monthly view use when no month is selected?

A. The first month of the forecast window.
B. The current calendar month.
C. The last month of the forecast window.
D. Not yet defined.
E. Not applicable.
X. Other (please specify)

[Answer]: A. The first month of the forecast window.
