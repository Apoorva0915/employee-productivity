# CI/CD Pipeline — u3-monthly-forecast

**Upstream:** `logical-components.md`, `security-design.md`, `functional-spec.md`, `infrastructure-specification.md`, `contract-summary.md`, `performance-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `components.md`.

## Delivery path (this release)

1. Start local PostgreSQL with Docker Compose and wait until PostgreSQL accepts connections. [Q3]
2. Back up the Compose PostgreSQL database before migrating. The backup file is `backups/forecaster-forecast-<commit>.sql`, named for the commit that is checked out before that migration. From the repository root, the operator creates `backups` if needed and runs `docker compose exec -T postgres pg_dump -U postgres productivity_assistant > backups/forecaster-forecast-<commit>.sql`. The dump uses the same database the application reads and the rollback restores. [NFR9.1]
3. Apply Prisma migrations with `npm run db:migrate`. This migration adds forecast versions, forecast rows, and the project-and-month index. It does not use `npm run db:push`.
4. Keep `FORECASTER_DEMO_PASSWORD` in the local `.env` file when a demo seed is wanted, and run `npm run db:seed-forecaster`. Access seeds the demo users first. Projects and baseline creates Project Phoenix and its ownership. Monthly forecasting then submits the first forecast-window month. An existing submission is left unchanged. A seed is not run when the password is unset. [NFR5.4]
5. Run `npm test`. Existing productivity tests remain green. [NFR7.1]
6. Run the application with `npm run dev`.

## Stage → gate mapping (when CI is introduced later)

| Stage | Gate |
|---|---|
| Test | `npm test` remains green |
| Build | `npm run build` succeeds |
| Lint | `next lint` stays green once CI exists |

## Deployment strategy

Manual and local. Finished work reaches `main` by pull request. No staging or production environment is added. [NFR9.1]

Forecast routes enforce the access checks in `infrastructure-specification.md` before any forecast payload is returned. A named inactive or unknown project returns 404 for every persona, including System Admin. The route does not depend on `authorizeProject` to produce that 404. [NFR2.2]

## Rollback

Rollback stops the application and checks out the earlier commit. The operator then runs `docker compose down -v` to remove the Compose volume `postgres_data`, and `docker compose up -d` to start an empty PostgreSQL. After PostgreSQL accepts connections, the operator restores that earlier commit's backup from the repository root with `Get-Content -Raw backups/forecaster-forecast-<commit>.sql | docker compose exec -T postgres psql -U postgres productivity_assistant`. The forecast tables and that migration record are gone after the restore. Each migration run keeps its own backup file. [NFR9.1]

## Secrets

SESSION_SECRET, DATABASE_URL, and FORECASTER_DEMO_PASSWORD stay in the local environment. They are not committed. `backups/` stays ignored and is not committed. This unit does not write the AI log. [NFR8.1]
