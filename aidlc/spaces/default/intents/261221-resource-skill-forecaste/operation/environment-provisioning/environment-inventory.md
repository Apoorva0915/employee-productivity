# Environment Inventory

**Upstream:** per-unit `infrastructure-specification`, and `cd-config`.

## Environments

| Environment | Status | Topology |
|---|---|---|
| Local | Provisioned | Next.js on localhost, Docker Compose PostgreSQL 16 with pgvector |
| Staging | Not created | The infrastructure specifications and `cd-config` keep delivery local |
| Production | Not created | The infrastructure specifications and `cd-config` keep delivery local |
| AWS account | Not used | No VPC, subnet, security group, load balancer, or CDK stack is in this repository |

## Local resources

| Resource | Identifier | Configuration | Validation |
|---|---|---|---|
| PostgreSQL | Compose service `postgres`, container `ai-dlc-postgres-1` | Image `pgvector/pgvector:pg16`. Host port 5440 maps to 5432. Database `productivity_assistant`. Volume `postgres_data`. | Container up. `pg_isready` accepted connections. |
| Schema | Prisma migrations | Seven migrations applied with `npm run db:migrate`. No pending migrations. | `prisma migrate deploy` reported no pending migrations. |
| Application runtime | Local Next.js | `npm run dev`, or `npm run build` and `npm start`. | Production build succeeded in CI Pipeline. The local production server is not running during this check. |
| Secrets | Local `.env` | `DATABASE_URL` and `SESSION_SECRET` are set. `GEMINI_API_KEY` is set. `FORECASTER_DEMO_PASSWORD` is unset. `.env` and `backups/` are gitignored. | Names checked without printing values. |

## Shared consumers

The same local Next.js process and PostgreSQL database serve `u1-access-personas`, `u2-projects-baseline`, `u3-monthly-forecast`, `u4-tracker-report`, and `u5-matcher-advisor`.

## Assumptions & Open Questions

None.
