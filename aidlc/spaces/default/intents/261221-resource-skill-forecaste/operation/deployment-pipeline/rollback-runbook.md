# Rollback Runbook

**Upstream:** `ci-config`, `quality-gates`, per-unit `infrastructure-specification`, and per-unit `cicd-pipeline`.

## When to roll back

Roll back when the local start fails, `GET /api/health` reports the database unreachable, login does not return 200, or a signed-in screen that previously worked now fails after the new commit.

## Default rollback

The default rollback stops the application, checks out the earlier commit, and starts the application again. The existing PostgreSQL volume stays in place. An earlier commit does not read tables added by a later migration. [Q4]

1. Stop `npm run dev` or `npm start`.
2. Check out the earlier commit.
3. Run `npm ci` if that commit's lockfile differs.
4. Start with `npm run dev`, or `npm run build` and `npm start`.
5. Confirm `GET /api/health` and `GET /login`.

## Database restore

Restore the database only when the data itself must return to the backup. Restore into the running database. Do not delete the volume for this path.

From the repository root:

```powershell
Get-Content -Raw backups/forecaster-<commit>.sql | docker compose exec -T postgres psql -U postgres productivity_assistant
```

After the restore, confirm that PostgreSQL accepts connections and that login still works. If the named backup file is missing, do not restore and do not wipe the volume.

## Volume wipe

`docker compose down -v` deletes the shared Compose volume `postgres_data`. That volume holds the whole Employee Productivity Assistant database, including productivity data and every forecaster table.

Use the wipe only after confirming the named backup file exists. Then:

1. `docker compose up -d`
2. Wait until PostgreSQL accepts connections
3. Restore the backup with the `psql` command above
4. Repeat the health and login checks

If restore fails, the volume stays empty until a backup is restored. Each migration run keeps its own backup file.

## Escalation

One person does this integration with AI assistance. If the local restore fails, stop and keep the named backup file. There is no on-call rotation and no staging environment to fail over to.

## Assumptions & Open Questions

None.
