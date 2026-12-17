# CI/CD Pipeline — u6-summaries

**Upstream:** NFR5 / NFR5.5, team Testing Posture, project Mandated Prettier + `next lint`, `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `logical-components.md`, `components.md`.  
**Stance:** Full CI/CD and staging-on-merge are **not required** this release. Document local / future-CI path for summaries.

## Delivery path (this release)

1. Align C4 daily/weekly GET: session + C7 + `subjectUserId` (remove open `userId`).
2. SummaryAggregator via C8 only; document aggregation (completed in window; pending backlog; overdue UTC).
3. NarrativePort: injectable Bedrock/LangGraph; on fail keep counts + `bedrockError` (AC4.1.3).
4. Align response to C4 Summary shape (`completedCount`, `pendingCount`, `overdueCount`, `narrative`, `bedrockError`).
5. Update S4 pages for subjectUserId + bedrockError banner + zeros empty state.
6. Add/adjust Vitest: authorize deny, zeros, Bedrock fail preserves counts, C8 aggregate, no open userId.
7. Run Prettier (once configured) on touched TS.
8. Run `next lint` / `npm run lint` if non-interactive config exists.
9. Run unit-scoped vitest + `npm test` green.
10. Manual smoke: daily/weekly self; manager subject; Bedrock mock fail banner.
11. Merge to `main` via **pull request**.

## Stage → gate mapping (when CI is introduced later)

| Stage | Gate | Summary-specific |
|-------|------|------------------|
| Install | deps resolve | no new infra deps expected |
| Lint | `next lint` green | `/api/summaries` + `src/lib/summaries` |
| Format | Prettier check | same |
| Unit test | `npm test` | authorize, zeros, Bedrock degrade, C8 |
| Build | `npm run build` | Summary routes + S4 pages |
| Deploy | Manual/local `npm start` + Compose | Session + DATABASE_URL; Bedrock env optional |
| Smoke | daily/weekly + `/api/health` | Counts work; Bedrock optional |

## Deployment strategy

- **Strategy:** In-process with app; no separate summary container.
- **Rollback:** Revert PR / previous app revision; no summary migrations.
- **Secrets in CI:** Reuse `DATABASE_URL` / `SESSION_SECRET` / `BEDROCK_*` / `AWS_*`; never commit.

## Explicit deferrals

- CDK/Bedrock provisioning, summary CDN/cache, staging, WAF — out of this release (NFR5 / Q6).
- Digest job — **u4/u5**.
