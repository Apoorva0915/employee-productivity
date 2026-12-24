# Incident Response Questions

## Q1. [Operations] What are the most likely failure modes?

`reliability-design` fail-closes database and access-store failures with 503. `alarms.md` names process, health, access, forecast, report, matcher, and advisor failures. `infrastructure-specification` keeps one local Next.js process and Compose PostgreSQL.

A. Database unavailable, the local process not serving, fail-closed 503 reads, a Gemini advisor timeout, and a failed local start after a new commit.
B. Multi-AZ failover and regional AWS outage.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. Database unavailable, the local process not serving, fail-closed 503 reads, a Gemini advisor timeout, and a failed local start after a new commit.

## Q2. [Operations] What are the escalation paths and on-call rotations?

Team practice is one person doing this integration with AI assistance. The rollback runbook says there is no on-call rotation and no staging environment.

A. The person doing the local delivery is the only responder. There is no on-call rotation. If local restore fails, stop and keep the named backup.
B. Create a weekly on-call rotation with a secondary responder.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. The person doing the local delivery is the only responder. There is no on-call rotation. If local restore fails, stop and keep the named backup.

## Q3. [Operations] What automated remediation is possible?

Delivery is manual and local. There is no SSM, Lambda remediator, or auto-scaling.

A. No automated remediation. Restart Compose or the local process, then use the rollback runbook if the start still fails.
B. Add SSM automation that restarts the service on alarm.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. No automated remediation. Restart Compose or the local process, then use the rollback runbook if the start still fails.

## Q4. [Operations] What are the communication procedures during incidents?

There is no status page, on-call channel, or production stakeholder list for this local delivery.

A. The local operator records the timeline in the process notes. There is no external status page.
B. Post SEV1 updates to a public status page within 20 minutes.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. The local operator records the timeline in the process notes. There is no external status page.

## Q5. [Operations] What are the RTO and RPO targets?

Local recovery is a manual return to an earlier commit and a locally restored database. A named backup is taken before a pending migration.

A. RTO is the local restart or rollback: stop, restore or check out, start, and recheck health. RPO is the last named backup when data must return; otherwise the Compose volume is kept.
B. RTO under 5 minutes and RPO zero with Multi-AZ replication.
C. Not yet defined.
X. Other (please specify)

[Answer]: A. RTO is the local restart or rollback: stop, restore or check out, start, and recheck health. RPO is the last named backup when data must return; otherwise the Compose volume is kept.
