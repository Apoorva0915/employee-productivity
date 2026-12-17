# Infrastructure Design — observation diary (u2-foundation)

## Interpretations

- 2026-12-15T20:32:53Z — No new AWS services for pilot; OIDC IdP is external env config only.
- 2026-12-15T20:32:53Z — SESSION_SECRET is the critical host env; fail-closed is application policy, not a cloud secret manager yet.

## Deviations

- None.

## Tradeoffs

- 2026-12-15T20:32:53Z — Deferred Cognito/Secrets Manager IaC to keep NFR5 manual/local delivery.

## Open questions

- None blocking Infrastructure Design.
