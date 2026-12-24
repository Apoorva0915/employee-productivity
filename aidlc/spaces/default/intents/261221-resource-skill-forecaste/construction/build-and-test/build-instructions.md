# Build Instructions

## Prerequisites

- Node.js 22 and npm
- Docker Compose
- Local PostgreSQL from `docker-compose.yml` on host port 5440

## Dependency installation

```bash
npm install
```

`postinstall` runs `prisma generate`.

## Environment setup

Copy `.env.example` to `.env` and fill local values. Keep secrets in the local `.env` only.

Required for the local app:

- `DATABASE_URL` pointing at `postgresql://postgres:postgres@localhost:5440/productivity_assistant`
- `SESSION_SECRET` of at least 32 characters
- `GEMINI_API_KEY` when advisor drafts should call Gemini

Optional:

- `FORECASTER_DEMO_PASSWORD` only when a local demo seed is wanted. Leave it unset otherwise. Do not commit it.

Start the database:

```bash
docker compose up -d
```

Apply Prisma migrations:

```bash
npm run db:migrate
```

## Build commands

```bash
npm run build
```

This runs `prisma generate` and `next build`.

## Build verification

1. `npm run build` exits 0.
2. `npx tsc --noEmit` reports no TypeScript errors.
3. Start the local server with `npm run dev` or `npm start` after a successful build.
4. Open `http://localhost:3000/login`. An unsigned-in visit to `/projects` redirects to sign-in.

## Local services

The only required local service is PostgreSQL 16 with pgvector. There is no staging or production environment in this repository.

## Troubleshooting

- If Prisma cannot connect, confirm Docker Compose is running and port 5440 is free.
- If `npm run db:migrate` reports a pending migration, apply it before starting the advisor or AI log.
- If `prisma generate` fails with a file lock, stop the local Next.js process and retry.
- If the advisor draft is unavailable, check `GEMINI_API_KEY`. Matcher, tracker, and report stay usable without Gemini.
