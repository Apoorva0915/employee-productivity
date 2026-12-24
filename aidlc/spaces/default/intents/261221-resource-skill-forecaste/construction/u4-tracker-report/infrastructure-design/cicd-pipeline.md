# CI/CD Pipeline — u4-tracker-report

**Upstream:** `logical-components.md`, `security-design.md`, `functional-spec.md`, `infrastructure-specification.md`, `contract-summary.md`, `performance-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `components.md`.

## Delivery path (this release)

1. Start local PostgreSQL with Docker Compose and wait until PostgreSQL accepts connections. [Q3]
2. Back up the Compose PostgreSQL database before applying any pending migration. The backup file is `backups/forecaster-report-<commit>.sql`, named for the commit that is checked out before that run. From the repository root, the operator creates `backups` if needed and runs `docker compose exec -T postgres pg_dump -U postgres productivity_assistant > backups/forecaster-report-<commit>.sql`. The dump uses the same database the application reads and the rollback restores. [NFR9.1]
3. Apply Prisma migrations with `npm run db:migrate`. This unit adds no schema change of its own. The command applies migrations already owned by earlier units. It does not use `npm run db:push`.
4. Keep `FORECASTER_DEMO_PASSWORD` in the local `.env` file when a demo seed is wanted, and run `npm run db:seed-forecaster` only when that password is set. This unit does not create the demo users, projects, or submission.
5. Run `npm test`. Existing productivity tests remain green. The same command runs the local latency check named below. [NFR7.1]
6. The local latency check is part of `npm test`. It loads about 50 projects, 3 months, and about 10 rows per month, registers the matcher, and issues 20 tracker requests, 20 org-report requests, and 20 CSV requests as Management. Each request records elapsed milliseconds from route entry. p95 is the 19th of those 20 values after they are sorted, and the check uses HTTP 200 responses only. A 503 is excluded from the p95. The check fails if any of the three p95 values is 2000 milliseconds or more. [NFR1.1, NFR1.2, NFR1.5]
7. The same `npm test` run includes one forced unavailable case for each of the tracker, the org report, and the CSV. Each case must return HTTP 503 with `application/problem+json` and `type`, `title`, and `status`, and no tracker, report, or CSV data. Shared contract C4 currently lists 200, 400, 401, and 403 on those paths. Until a later contract update adds `Unavailable` to those three paths, these route tests are the delivery check for the 503 responses this design requires.
8. Run the application with `npm run dev`.

## Stage → gate mapping (when CI is introduced later)

| Stage | Gate |
|---|---|
| Test | `npm test` remains green |
| Build | `npm run build` succeeds |
| Lint | `next lint` stays green once CI exists |

## Deployment strategy

Manual and local. Finished work reaches `main` by pull request. No staging or production environment is added. [NFR9.1]

Tracker, report, and CSV routes enforce the access checks in `infrastructure-specification.md` before any protected payload is returned. A database failure, an access-store failure, a registered matcher failure, or a request that reaches the shared two-second deadline returns 503 and no data. [NFR2.1, NFR2.3, NFR5.2, NFR5.3]

## Rollback

This unit adds no schema change. The default rollback stops the application, checks out the earlier commit, and starts the application again. The existing PostgreSQL volume is left in place. [NFR9.1]

If the database itself must return to the backup, the operator restores into the running database without deleting the volume. From the repository root: `Get-Content -Raw backups/forecaster-report-<commit>.sql | docker compose exec -T postgres psql -U postgres productivity_assistant`. After the restore, the operator confirms that PostgreSQL accepts connections and that a Management session can open the submission tracker. If the named backup file is missing, the operator does not restore and does not wipe the volume.

`docker compose down -v` deletes the shared Compose volume `postgres_data`. That volume holds the whole Employee Productivity Assistant database, including productivity data and every forecaster unit, not only reporting reads. The operator uses that wipe only after confirming the named backup file exists. After `docker compose up -d` and after PostgreSQL accepts connections, the operator restores that backup with the same `psql` command above, then repeats the connection and tracker checks. If restore fails, the volume stays empty until a backup is restored. Each run keeps its own backup file.

## Secrets

SESSION_SECRET and DATABASE_URL stay in the local environment. They are not committed. `backups/` stays ignored and is not committed. This unit adds no new secret and does not write the AI log. [NFR8.1]

## Assumptions & Open Questions

None.
