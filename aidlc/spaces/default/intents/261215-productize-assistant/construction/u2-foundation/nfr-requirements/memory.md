# NFR Requirements — observation diary (u2-foundation)

## Interpretations

- 2026-12-15T20:21:37Z — Security (NFR4) is the primary category for this Unit; operability logging consumes U7 helper rather than redefining health.
- 2026-12-15T20:21:37Z — OIDC stays generic env-config; Cognito is one possible issuer, not a mandatory AWS-only path this release.

## Deviations

- None.

## Tradeoffs

- 2026-12-15T20:21:37Z — Cookie sessions over Redis for NFR5 pilot scale; revisit if multi-instance deploy appears.

## Open questions

- None blocking; IdP vendor remains env for infra.
