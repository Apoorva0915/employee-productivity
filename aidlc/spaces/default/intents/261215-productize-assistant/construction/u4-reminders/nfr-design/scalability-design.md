# Scalability Design — u4-reminders

**Upstream:** `scalability-requirements.md` (NFR2.1–NFR2.2, NFR5.1–NFR5.2), NFR5 delivery posture.

## Strategy

Stay on **shared Compose Postgres + one Next.js process**. Digest is a daily in-process loop via C9, not a queue fan-out.

| NFR ID | Design approach |
|--------|-----------------|
| NFR2.1 | Prisma `ReminderRun` on existing PostgreSQL; additive indexes if day-idempotency queries need them. |
| NFR2.2 | All Task reads via C8 (`userId` scope); ReminderRun lookup by userId + UTC day window for BR4.10. |
| NFR5.1 | Shared Prisma pool; design for ≥ 5 concurrent in-app reminder GETs. |
| NFR5.2 | Pilot ≤ ~50 users with pending digests / ≤ ~500 titles per user; no message bus. |

## Growth trigger (future)

If digest wall time exceeds NFR1.5: introduce bounded concurrency on sends and/or U5 batching — still library-owned C9, not open HTTP. CDN caching of reminder GET is out of release (NFR5).
