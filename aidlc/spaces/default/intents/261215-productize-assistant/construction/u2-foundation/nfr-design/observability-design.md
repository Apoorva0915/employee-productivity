# Observability Design — u2-foundation

**Upstream:** `observability-requirements.md` (NFR1.7–NFR1.9, NFR5.4), U7 StructuredLogger, NFR4.10.

## Logging

| Event | Level | Notes |
|-------|-------|-------|
| Lockout engaged | warn | userId (not email if avoidable), count; never password |
| SSO failure / cancel | warn | reason code; no tokens |
| authorize forbidden at HTTP edge | info/warn | actor/target ids + action; no secrets |
| SESSION_SECRET missing | error | configuration; no secret value |
| Successful login | optional info | low volume; may omit at pilot |

Use U7 `StructuredLogger` only — no ad-hoc unstructured console for boundary failures on U2 paths.

## Metrics / alerts

None required this release (NFR1.9 / NFR5.4). Operators rely on logs + manual checks.
