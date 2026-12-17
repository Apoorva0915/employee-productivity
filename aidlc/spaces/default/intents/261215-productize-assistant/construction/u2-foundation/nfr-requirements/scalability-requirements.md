# Scalability Requirements — u2-foundation

**Upstream:** `functional-spec.md`, `requirements.md` (NFR2, NFR5), C1, C7.  
**Context:** Single-environment pilot; small concurrent user set.

| ID | Requirement | Target | Measure | Source |
|----|-------------|--------|---------|--------|
| NFR5.1 | Auth endpoints shall support pilot concurrent sign-in without dedicated auth scale-out. | Sustain **≥ 5 concurrent** local login/register attempts on one app process + Compose Postgres without connection exhaustion beyond the shared pool. | Local concurrent curl / Vitest. | NFR5, FR5.1 |
| NFR5.2 | ManagerReportee graph shall remain efficient at pilot org size. | Design for **≤ ~500** relationship rows without special sharding; unique (managerId, reporteeId); indexed FKs. | Schema review / explain plans optional. | NFR2, US6.1 |
| NFR2.1 | User and ManagerReportee persistence shall use the shared PostgreSQL instance. | Prisma models on the existing DB; no separate auth database this release. | Schema + migrations. | NFR2 |
| NFR2.2 | authorize lookups shall use indexed managerId/reporteeId queries, not full-table user scans. | Prefer existence check on ManagerReportee for manager read; never return full user directory for picker (BR2.15). | Code review. | NFR2, FR4.2 |

## Growth notes

Pilot is a single team. Horizontal session stores (Redis) and Cognito user pools at scale are deferred; cookie sessions + Postgres are sufficient for NFR5.
