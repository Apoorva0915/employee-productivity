# Employee Productivity Assistant

Local POC for employee tasks, in-app reminders, AI summaries, and manager → reportee visibility.

## Stack

- Next.js 15 (App Router) + TypeScript
- Prisma + PostgreSQL (pgvector image via Docker)
- Vitest

## Quick start

1. Copy env: `cp .env.example .env` (set `DATABASE_URL` to Postgres; Docker Compose maps host port **5440**)
2. Start DB: `docker compose up -d`
3. Install: `npm install`
4. Migrate: `npm run db:migrate`
5. Dev server: `npm run dev` → http://localhost:3000

## Demo roles

Register users in the UI, then set roles in Postgres if needed (`employee` | `manager` | `pilot_admin`). Pilot admins use **Admin** to link manager ↔ reportee by **email**.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Local Next.js server |
| `npm test` | Unit/API tests |
| `npm run build` | Production build |
| `npm run db:migrate` | Apply Prisma migrations |
