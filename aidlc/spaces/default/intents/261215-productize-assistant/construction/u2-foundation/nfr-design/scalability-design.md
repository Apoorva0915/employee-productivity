# Scalability Design — u2-foundation

**Upstream:** `scalability-requirements.md` (NFR5.1–NFR5.2, NFR2.1–NFR2.2), NFR5 delivery posture.

## Strategy

Single Next.js process + Compose Postgres for the pilot. Scale by **indexed schema and shared pool**, not by splitting auth into a fleet.

| NFR ID | Design approach |
|--------|-----------------|
| NFR5.1 | Cookie sessions (no sticky Redis); Prisma pool shared with the app; sustain ≥ 5 concurrent auth attempts. |
| NFR5.2 | ManagerReportee unique (managerId, reporteeId); FK indexes; design capacity ~500 links. |
| NFR2.1 | User + ManagerReportee on the same PostgreSQL as tasks; Prisma migrations additive. |
| NFR2.2 | authorize uses indexed existence queries; GET `/api/org/reportees` returns only actor’s edges (BR2.15). |

## Growth trigger (future)

If multi-instance deploy appears: move to shared session store or Cognito-managed sessions; keep C7 authorize API stable.
