# Runbooks

**Upstream:** `dashboards`, `alarms`, `reliability-design`, `security-design`, and `infrastructure-specification`. Recovery steps also follow the Deployment Pipeline rollback runbook.

These runbooks are local procedures. There is no SSM Automation document, AWS Incident Manager plan, or AWS Backup vault. [Q3] `infrastructure-specification` keeps one Next.js process and Compose PostgreSQL.

Do not print `.env` secrets. Do not wipe the Compose volume unless a named backup exists.

## RB1. Local process not serving

Trigger: port 3000 is not serving, or `GET /login` does not return 200. See `alarms.md` and `dashboards.md`.

1. Confirm `npm start` or `npm run dev` is running.
2. If the process exited, start it again with `npm start` after a production build, or with `npm run dev`.
3. Confirm `GET /api/health` and `GET /login`.
4. If the new commit still fails, follow RB5.

## RB2. Database unavailable

Trigger: `GET /api/health` returns `database` false, or Compose PostgreSQL is not accepting connections. `reliability-design` fail-closes reads with 503.

1. Run `docker compose up -d`.
2. Wait until `docker compose exec postgres pg_isready -U postgres -d productivity_assistant` accepts connections.
3. Recheck `GET /api/health`.
4. If PostgreSQL still fails, stop and keep the Compose volume. Do not run `docker compose down -v`.

## RB3. Fail-closed 503 on a forecaster read

Trigger: `forecaster_*_unavailable` or `forecaster_*_failed` in the local application log, and the screen offers Retry.

1. Confirm RB2 first. Access, project, forecast, tracker, report, matcher, and advisor reads return 503 when the database or access store is unavailable. [reliability-design]
2. Retry the screen after health returns `database` true.
3. A 401 or 403 is an authorization result, not this runbook. `security-design` keeps unsigned and wrong-persona requests refused.

## RB4. Advisor draft unavailable

Trigger: an advisor run fails, times out, or reports unavailable. The matcher stays usable.

1. Confirm the matcher screen still loads.
2. If `GEMINI_API_KEY` is unset, the advisor reports unavailable by design. Do not write a key into a committed file.
3. A later try starts a new run and counts toward the 5-runs-in-10-minutes limit.
4. Do not change forecast rows to work around an unavailable draft.

## RB5. Failed local start after a new commit

Trigger: the local start fails, health reports the database unreachable, login does not return 200, or a signed-in screen that previously worked now fails.

1. Stop `npm run dev` or `npm start`.
2. Check out the earlier commit.
3. Run `npm ci` if that commit's lockfile differs.
4. Start with `npm run dev`, or `npm run build` and `npm start`.
5. Confirm `GET /api/health` and `GET /login`.
6. Restore a named backup only when the data itself must return. If the named backup is missing, do not restore and do not wipe the volume.

## RB6. Database restore

Use this only when RB5 says the data must return.

```powershell
Get-Content -Raw backups/forecaster-<commit>.sql | docker compose exec -T postgres psql -U postgres productivity_assistant
```

After the restore, confirm PostgreSQL accepts connections and that login still works.

## Security

These runbooks do not change IAM, network policy, or encryption. Session secrets, password hashes, and Gemini credentials stay out of logs and notes. [security-design]

## Assumptions & Open Questions

None.
