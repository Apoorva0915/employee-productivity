# CI/CD Pipeline — u2-projects-baseline

**Upstream:** `logical-components.md`, `security-design.md`, `functional-spec.md`, `infrastructure-specification.md`, `contract-summary.md`.

## Delivery path (this release)

1. Start local PostgreSQL with Docker Compose and wait until PostgreSQL accepts connections. [Q3]
2. Back up the Compose PostgreSQL database before migrating. The backup file is `backups/forecaster-projects-<commit>.sql`, named for the commit that is checked out before that migration. The operator runs `docker compose exec -T postgres pg_dump -U postgres productivity_assistant` and saves that output to that file. The dump uses the same database the application reads and the rollback restores.
3. Apply Prisma migrations with `npm run db:migrate`. This migration adds the project and technology tables and their indexes. It does not use `npm run db:push`.
4. Keep `FORECASTER_DEMO_PASSWORD` in the local `.env` file when a demo seed is wanted, and run `npm run db:seed-forecaster`. Access seeds the demo users first. The project seed contribution then creates technologies, skill suggestions, adjacency, Project Phoenix, and its baseline, and asks access to create Phoenix ownership. An existing record is left unchanged. A seed is not run when the password is unset.
5. Run `npm test`. [NFR7.1]
6. Run the application with `npm run dev`.

## Stage → gate mapping (when CI is introduced later)

| Stage | Gate |
|---|---|
| Test | `npm test` remains green |
| Build | `npm run build` succeeds |
| Lint | `next lint` stays green once CI exists |

## Deployment strategy

Manual and local. Finished work reaches `main` by pull request. No staging or production environment is added. [NFR9.1]

Project routes enforce the access checks in `infrastructure-specification.md` before any project or technology payload is returned. A named inactive or unknown project returns 404 for every persona, including System Admin, on both the project route and the technologies route. Neither route depends on `authorizeProject` to produce that 404.

## Rollback

Rollback stops the application and checks out the earlier commit. The operator then runs `docker compose down -v` to remove the Compose volume `postgres_data`, and `docker compose up -d` to start an empty PostgreSQL. After PostgreSQL accepts connections, the operator restores `backups/forecaster-projects-<commit>.sql` for that earlier commit with `docker compose exec -T postgres psql -U postgres productivity_assistant`. The project tables and that migration record are gone after the restore. Each migration run keeps its own backup file. [NFR5.4]

## Secrets

SESSION_SECRET, DATABASE_URL, and FORECASTER_DEMO_PASSWORD stay in the local environment. They are not committed. `backups/` stays ignored and is not committed. [NFR8.1]
