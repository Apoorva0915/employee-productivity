# Build Instructions — productize-assistant

## Prerequisites

- Node.js 20+ and npm
- Docker Compose for PostgreSQL (`docker compose up -d`)
- Copy `.env.example` → `.env` and set at least `DATABASE_URL`, `SESSION_SECRET`, and for digest cron `DIGEST_JOB_TOKEN`

## Install

```bash
npm install
```

## Database

```bash
npx prisma migrate deploy
npx prisma generate
```

On Windows, if `prisma generate` fails with `EPERM` renaming `query_engine-windows.dll.node`, stop `npm run dev` (or any process locking the Prisma engine) and retry.

## Production build

```bash
npm run build
```

Equivalent steps: `prisma generate && next build`.

## Build verification

- Exit code `0`
- `.next/` produced
- Typecheck/lint phase inside `next build` completes without errors

## Local run (after build)

```bash
npm start
```

## Dev run

```bash
npm run dev
```

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| `EPERM` on Prisma engine rename | Dev server / antivirus lock | Stop `npm run dev`, retry `npx prisma generate` |
| Next.js route type error on non-route export | Exported consts from `route.ts` | Keep only HTTP handlers exported from App Router route modules |
| `DIGEST_JOB_TOKEN` unset | Job env not configured | Set token in `.env`; unset fails closed on `POST /api/jobs/digest` |
