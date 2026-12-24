# CD Configuration

**Upstream:** `ci-config`, `quality-gates`, per-unit `infrastructure-specification`, and per-unit `cicd-pipeline`.

## Delivery path

Continuous delivery is a documented local procedure. GitHub Actions runs the CI gates. It does not deploy. The person doing the local delivery starts the application after those gates succeed. [Q2] [Q3]

## Local release steps

1. Confirm `.github/workflows/ci.yml` passed for the commit, or run the same commands locally: `npm run db:migrate`, `npx tsc --noEmit`, `npm test`, and `npm run build`.
2. Start local PostgreSQL with `docker compose up -d` and wait until PostgreSQL accepts connections.
3. Back up the Compose database before applying a pending migration. From the repository root, create `backups` if needed and run `docker compose exec -T postgres pg_dump -U postgres productivity_assistant > backups/forecaster-<commit>.sql`.
4. Apply migrations with `npm run db:migrate`. Do not use `npm run db:push`.
5. Leave `FORECASTER_DEMO_PASSWORD` unset unless a demo seed is wanted. Do not write a password into `.env` for this release.
6. Keep `DATABASE_URL`, `SESSION_SECRET`, `GEMINI_API_KEY`, and `GEMINI_MODEL` in the local `.env` file. Do not commit `.env`.
7. Start the application with `npm run dev`, or with `npm run build` followed by `npm start` for a local production-style run.
8. Confirm `GET /api/health` returns `status` `ok` and `database` true, and that `GET /login` returns 200.

## Environments

| Environment | Present | How it is reached |
|---|---|---|
| Local | Yes | Docker Compose PostgreSQL on host port 5440, and the Next.js process on localhost |
| Staging | No | Not created |
| Production | No | Not created |

## Promotion matrix

| From | To | Gate |
|---|---|---|
| Pull request or `main` | Local run | CI gates in `quality-gates` pass, then the person starts the local application |

There is no further promotion. [Q2]

## Secrets

`SESSION_SECRET`, `DATABASE_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL`, and `FORECASTER_DEMO_PASSWORD` stay in the local environment. `backups/` stays ignored.

## Assumptions & Open Questions

None.
