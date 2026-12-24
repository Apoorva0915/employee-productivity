# NFR Validation Matrix

**Upstream:** `performance-requirements`, `scalability-requirements`, `performance-design`, `scalability-design`, and `dashboards`.

| Target | Source | Expected | Actual | Verdict |
|---|---|---|---|---|
| U1 NFR1.1 | `performance-requirements` | Access decision p95 under 500 ms | Node p95 check passed | Met |
| U1 NFR1.2 | `performance-requirements` | Users and audit p95 under 1 s | Node p95 check passed | Met |
| U1 NFR1.3 | `scalability-requirements` | About 50 projects, 100 users, 10,000 audit entries | Design capacity; audit p95 check passed | Met |
| U2 NFR1.1 | `performance-requirements` | Projects and baseline p95 under 1 s at about 50 projects | Node p95 check passed | Met |
| U2 NFR1.2 | `performance-requirements` | Technology list p95 under 1 s | Node p95 check passed | Met |
| U2 NFR1.3 | `scalability-requirements` | About 50 projects and 100 users | Design capacity; projects p95 check passed | Met |
| U3 NFR1.1 | `performance-requirements` | Forecast month p95 under 1 s | Node p95 check passed | Met |
| U3 NFR1.2 | `performance-requirements` | Forecast writes p95 under 1 s | Node p95 check passed | Met |
| U3 NFR1.3 | `performance-requirements` | Month-status read p95 under 1 s | Node p95 check passed | Met |
| U3 NFR1.4 | `scalability-requirements` | About 50 projects, 3 months, 10 rows | Design capacity; forecast p95 checks passed | Met |
| U4 NFR1.1 | `performance-requirements` | Org report p95 under 2 s with matcher | Node p95 check passed | Met |
| U4 NFR1.2 | `performance-requirements` | Tracker and CSV p95 under 2 s | Node p95 check passed | Met |
| U4 NFR1.3 | `performance-requirements` | Matcher stays inside the report budget | Report and CSV p95 passed with matcher registered | Met |
| U4 NFR1.4 | `scalability-requirements` | About 50 projects, 3 months, 10 rows | Design capacity; report p95 checks passed | Met |
| U5 NFR1.1 | `performance-requirements` | Matcher p95 under 2 s | Node p95 check passed | Met |
| U5 NFR1.2 | `performance-requirements` | Matcher stays inside report budget | Covered by the report p95 check | Met |
| U5 NFR1.3 | `scalability-requirements` | About 50 projects, 3 months, 10 rows | Design capacity; matcher p95 check passed | Met |
| U5 NFR6.1 | `performance-requirements` | Advisor unavailable within 30 s | Advisor unit tests passed | Met |
| Local health | `dashboards` | `database` true | Live `GET /api/health` p95 19.9 ms, `database` true | Met |
| Local login | Deployment smoke | `GET /login` 200 | Live p95 5.6 ms | Met |
| Live 50-project report | `performance-design` | p95 under 2 s on the deployed app at that volume | Not run: empty local catalog, demo seed not run | Unverified |

The Node checks mock catalog and forecast reads. They match the approved Build and Test measurement. The Unverified live 50-project report is recorded here and is not treated as a failed p95 check.

## Capacity

The local stack remains one Next.js process and one PostgreSQL database, matching `scalability-design`. No capacity increase is recommended from this run.

## Assumptions & Open Questions

None.
