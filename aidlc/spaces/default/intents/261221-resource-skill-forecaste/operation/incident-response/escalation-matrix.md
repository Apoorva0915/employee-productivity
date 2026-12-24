# Escalation Matrix

**Upstream:** `dashboards`, `alarms`, `reliability-design`, `security-design`, and `infrastructure-specification`.

## Responders

One person does this local delivery with AI assistance. There is no on-call rotation, secondary responder, or engineering-manager ladder. [Q2]

Contact for a local incident is the person doing the local delivery. If local restore fails, that person stops and keeps the named backup file. There is no staging environment to fail over to.

## Matrix

| Severity | Primary responder | Next step | When |
|---|---|---|---|
| High | The person doing the local delivery | Run the matching runbook in `runbooks.md`. If rollback restore fails, stop and keep the named backup. | Immediately |
| Low | The person doing the local delivery | Record the log line. Repair only if the local session is blocked. | During the local session |

## Communication

No external stakeholder broadcast is defined. The operator records the timeline locally. [Q4]

## Security

Escalation notes omit session secrets, password hashes, Gemini credentials, and personal free text. [security-design]

## Assumptions & Open Questions

None.
