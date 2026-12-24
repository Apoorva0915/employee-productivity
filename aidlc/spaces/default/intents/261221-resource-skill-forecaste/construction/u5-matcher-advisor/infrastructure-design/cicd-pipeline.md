# CI/CD Pipeline — u5-matcher-advisor

**Upstream:** `logical-components.md`, `security-design.md`, `functional-spec.md`, `infrastructure-specification.md`, `contract-summary.md`, `performance-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `components.md`.

## Delivery path (this release)

1. Start local PostgreSQL with Docker Compose and wait until PostgreSQL accepts connections. [Q3]
2. Back up the Compose PostgreSQL database before applying any pending migration. The backup file is `backups/forecaster-advisor-<commit>.sql`, named for the commit that is checked out before that run. From the repository root, the operator creates `backups` if needed and runs `docker compose exec -T postgres pg_dump -U postgres productivity_assistant > backups/forecaster-advisor-<commit>.sql`. The dump uses the same database the application reads and the rollback restores. [NFR9.1]
3. Apply Prisma migrations with `npm run db:migrate`. This unit adds advisor runs, advisor decisions, and the insert-only AI log. It does not use `npm run db:push`.
4. Keep `GEMINI_API_KEY` and `GEMINI_MODEL` in the local `.env` file. This unit adds no new secret name. Keep `FORECASTER_DEMO_PASSWORD` in the local `.env` file when a demo seed is wanted, and run `npm run db:seed-forecaster` only when that password is set. This unit does not create the demo users, projects, or submission. A seed is not run when the password is unset.
5. Run `npm test`. Existing productivity tests remain green. Gemini stays behind an injectable mock in those tests. The same command runs the local matcher latency check named below. [NFR7.1]
6. The local matcher latency check is part of `npm test`. It loads about 50 projects, 3 months, and about 10 rows per month, and issues 20 matcher requests as Management. Each request records elapsed milliseconds from route entry. p95 is the 19th of those 20 values after they are sorted, and the check uses HTTP 200 responses only. A 503 is excluded from the p95. The check fails if the p95 is 2000 milliseconds or more. [NFR1.1, NFR1.3, NFR1.4]
7. For this release, C5 OpenAPI is not the authoritative status list. `functional-spec.md` and `infrastructure-specification.md` are. The same `npm test` run includes one forced unavailable case for the matcher and one for an advisor run. Each case must return HTTP 503 with `application/problem+json` and `type`, `title`, and `status`, and no matcher or accepted recommendation. The same run checks that a sixth advisor run in 10 minutes returns 429, that personal data in an edited draft returns 400, and that a later decision on a decided run, or a decision on a run that is still drafting, unavailable, missing, or without a valid draft, returns 409 and stores nothing. Those route tests are the delivery check for matcher 503 and decision 409, which C5 does not list. This unit does not edit `contract-summary.md`.
8. Run the application with `npm run dev`.

## Stage → gate mapping (when CI is introduced later)

| Stage | Gate |
|---|---|
| Test | `npm test` remains green |
| Build | `npm run build` succeeds |
| Lint | `next lint` stays green once CI exists |

## Deployment strategy

Manual and local. Finished work reaches `main` by pull request. No staging or production environment is added. [NFR9.1]

Matcher and advisor routes enforce the access checks in `infrastructure-specification.md` before any protected payload is returned. A database failure or an access-store failure returns 503 and no data. A Gemini failure returns the draft as unavailable within 30 seconds and leaves the matcher usable. [NFR2.1, NFR2.3, NFR5.2, NFR5.3, NFR6.1]

## Rollback

This unit adds advisor runs, decisions, and the AI log. The default rollback stops the application, checks out the earlier commit, and starts the application again. The existing PostgreSQL volume is left in place. The earlier commit does not read the new tables. [NFR9.1]

If the database itself must return to the backup, the operator restores into the running database without deleting the volume. From the repository root: `Get-Content -Raw backups/forecaster-advisor-<commit>.sql | docker compose exec -T postgres psql -U postgres productivity_assistant`. After the restore, the operator confirms that PostgreSQL accepts connections and that a Management session can open the Reskill vs hire advisor. If the named backup file is missing, the operator does not restore and does not wipe the volume.

`docker compose down -v` deletes the shared Compose volume `postgres_data`. That volume holds the whole Employee Productivity Assistant database, including productivity data and every forecaster unit, not only advisor data. The operator uses that wipe only after confirming the named backup file exists. After `docker compose up -d` and after PostgreSQL accepts connections, the operator restores that backup with the same `psql` command above, then repeats the connection and advisor checks. If restore fails, the volume stays empty until a backup is restored. Each run keeps its own backup file.

## Secrets

SESSION_SECRET, DATABASE_URL, GEMINI_API_KEY, and GEMINI_MODEL stay in the local environment. They are not committed. FORECASTER_DEMO_PASSWORD stays local only when a demo seed is wanted. `backups/` stays ignored and is not committed. The Gemini credential is not written to the audit log, the AI log, an API response, or an application log. [NFR8.1]

## Assumptions & Open Questions

None.
