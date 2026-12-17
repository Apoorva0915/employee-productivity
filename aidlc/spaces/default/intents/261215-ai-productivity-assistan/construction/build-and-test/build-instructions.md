# Build Instructions

**Project:** Employee Productivity Assistant (Next.js / Prisma / PostgreSQL)  
**Scope:** poc · Zero-Unit

## Prerequisites

- Node.js 20+ and npm
- Docker Desktop (or local PostgreSQL 16+) for a live database
- Optional for AI narrative: AWS credentials and Bedrock model access

## Dependency installation

```bash
npm install
```

`postinstall` runs `prisma generate`.

## Environment

1. Copy `.env.example` to `.env`.
2. Set at least:
   - `DATABASE_URL` — Postgres connection string (matches `docker-compose.yml` by default)
   - `SESSION_SECRET` — long random string for iron-session
3. Optional: `BEDROCK_*` / AWS region for live narratives; `SMTP_*` for real email (console mock otherwise).

## Local services

```bash
docker compose up -d
npm run db:migrate
```

## Build

```bash
npm run build
```

Runs `prisma generate` then `next build`.

## Build verification

- Exit code `0` from `npm run build`
- Next.js production output under `.next/`
- Prisma client generated under `node_modules/.prisma`

## Unit tests (from Code Generation)

```bash
npm test
```

(`package.json` maps `test` → `vitest run`. Prefer this over `npm test -- --run`, which warns about an unknown npm config.)

## Health smoke (after migrate + `npm run dev` or `npm start`)

```bash
curl -s http://localhost:3000/api/health
```

Expect JSON with status and database connectivity flag.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| `Can't reach database server` | Docker/Postgres not up | `docker compose up -d`, check `DATABASE_URL` |
| Prisma migrate fails | Schema drift / wrong URL | Confirm `.env`, then `npm run db:migrate` |
| `SESSION_SECRET` errors | Missing env | Set `SESSION_SECRET` in `.env` |
| Bedrock narrative empty | No AWS/Bedrock | Expected POC fallback: structured counts, `narrative: null` |
| `npm test -- --run` warns | Redundant `--run` | Use `npm test` |
