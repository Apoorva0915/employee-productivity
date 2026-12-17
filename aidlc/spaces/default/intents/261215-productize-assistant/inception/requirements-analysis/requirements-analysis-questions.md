# Requirements Analysis Questions

**Intent:** Productize Employee Productivity Assistant (classic / brownfield)  
**Authoritative request:** Evolve the POC into a full-fledged product: production-ready auth and multi-user, deferred POC gaps (task edit UI, scheduled digests), meeting summarisation and proactive prioritisation as candidates, plus AWS production hardening.

## Q1 — What does “production-ready auth” mean for this release?

A. Hardened local email/password only (secure sessions, no secret fallbacks, password policy, lockout/rate limits) — no SSO yet
B. Local email/password **plus** SSO (e.g. OIDC/SAML or Cognito Hosted UI) in the same release
C. Replace local auth entirely with managed IdP (Cognito / SSO only)
X. Other (please specify)

[Answer]: B

## Q2 — How should multi-user access work (replacing the POC “anyone can view anyone”)?

A. **Manager/lead role** can view reportees’ tasks; peers cannot see each other
B. **Team membership**: users join teams; members see only their team’s tasks
C. **Explicit share**: owner grants view/edit to named users
D. Keep open visibility for now; only fix digest blast-radius and session security
X. Other (please specify)

[Answer]: A

## Q3 — Which deferred POC gaps must ship in this productization release?

A. **Both**: task **edit** (title/due date) in the UI **and** **scheduled** email digests
B. Task edit UI only; digests stay manual for now
C. Scheduled digests only; task edit can wait
D. Neither in this release (focus on auth / multi-user / hardening only)
X. Other (please specify)

[Answer]: A

## Q4 — Meeting summarisation for this release?

A. **In scope** — upload/paste meeting notes or transcript → summary + action items
B. **Out of scope** — defer to a later intent (document as future candidate only)
X. Other (please specify)

[Answer]: B

## Q5 — Proactive prioritisation agent for this release?

A. **In scope** — AI suggests what to work on next from pending/overdue tasks
B. **Out of scope** — defer to a later intent
X. Other (please specify)

[Answer]: B

## Q6 — What does “AWS production hardening” cover in this release?

A. **Foundation**: secrets via env/Secrets Manager pattern, structured logs + health, no insecure defaults, Bedrock/email failures handled — deploy story still manual/local per practices
B. **Foundation + deployable AWS path**: Dockerfile/ECS or Amplify/App Runner sketch, IAM least privilege for Bedrock, Postgres (RDS) guidance
C. **Full production**: CI/CD, staging env, monitoring/alarms, WAF/HTTPS edge — beyond current “manual/local” practice (would stretch practices)
X. Other (please specify)

[Answer]: A

## Q7 — Primary success metric for this productization release?

A. Internal pilot: secure multi-user tasks + reminders + summaries used daily by a small team
B. Demo-ready for leadership: auth + RBAC story + scheduled digests + health/ops story
C. Both A and B
X. Other (please specify)

[Answer]: C
