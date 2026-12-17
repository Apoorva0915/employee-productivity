# Scalability Design — u5-digest-worker

**Upstream:** `scalability-requirements.md` (NFR2.x, NFR5.x), C6, C9.

## Stance

Pilot = **one scheduled invoke/day**. U5 stays stateless (no job table). Duplicate cron hits rely on U4 UTC-day idempotency.

| Concern | Design |
|---------|--------|
| Persistence | None in U5 (NFR2.1) |
| Duplicates | Allow; U4 skip same UTC day (NFR2.2) |
| Scale-out | Not this release (NFR5.1) |
| Packaging | Same codebase; optional separate process (NFR5.2) |
