# CI/CD Pipeline — u1-access-personas

**Upstream:** `logical-components.md`, `security-design.md`, `functional-spec.md`, `infrastructure-specification.md`.

## Delivery path (this release)

1. Start local PostgreSQL with Docker Compose and wait until PostgreSQL accepts connections.
2. Back up the Compose PostgreSQL database before migrating. The backup file is `backups/forecaster-access-<commit>.sql`, named for the commit that is checked out before that migration. The operator runs `docker compose exec -T postgres pg_dump -U postgres postgres` and saves that output to that file.
3. Apply Prisma migrations with `npm run db:migrate`.
4. Set `FORECASTER_DEMO_PASSWORD` in the local `.env` file and run `npm run db:seed-forecaster`. That command reads `FORECASTER_DEMO_PASSWORD` from the local `.env` file. This u1 seed still finishes when the later units' seed contributors are not present.
5. Run `npm test`.
6. Run the application with `npm run dev`.

## Stage → gate mapping (when CI is introduced later)

| Stage | Gate |
|---|---|
| Test | `npm test` remains green |
| Build | `npm run build` succeeds |
| Lint | `next lint` stays green once CI exists |

## Deployment strategy

Manual and local. Finished work reaches `main` by pull request. No staging or production environment is added.

## Rollback

Rollback stops the application, checks out the earlier commit, and replaces the current database with an empty one. The operator then restores `backups/forecaster-access-<commit>.sql` for that earlier commit with `docker compose exec -T postgres psql -U postgres postgres`. The access tables and the access migration record are gone after that restore. Each migration run keeps its own backup file.

## Secrets

SESSION_SECRET, DATABASE_URL, and FORECASTER_DEMO_PASSWORD stay in the local environment. They are not committed. `backups/` is added to `.gitignore` in this release and is not committed.
