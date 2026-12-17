# Technology Stack

## Languages & Runtimes

| Technology | Version / notes |
|------------|-----------------|
| TypeScript | ^5.8.2, `strict: true` |
| Node.js | Implied by Next 15 / Vitest 3 (LTS recommended) |
| SQL | PostgreSQL 16 (Docker `pgvector/pgvector:pg16`) |

## Application Framework

| Layer | Choice |
|-------|--------|
| Web framework | Next.js ^15.1.0 (App Router) |
| UI library | React ^19.0.0, React DOM ^19.0.0 |
| Styling | Global CSS in `src/app/globals.css` (no CSS-in-JS framework) |
| API style | Next.js Route Handlers (REST JSON) |

## Data & Persistence

| Component | Technology |
|-----------|------------|
| ORM | Prisma ^6.5.0 (`@prisma/client`) |
| Migrations | `prisma/migrations` (SQL deploy via `db:migrate`) |
| Extensions | PostgreSQL `vector` enabled in schema (unused in models) |

## Security & Sessions

| Concern | Technology |
|---------|------------|
| Password hashing | bcryptjs ^3.0.2 (10 rounds) |
| Sessions | iron-session ^8.0.4 (encrypted cookie) |
| Input validation | zod ^3.24.2 |

## AI / ML

| Component | Technology |
|-----------|------------|
| LLM host | AWS Bedrock Runtime (`@aws-sdk/client-bedrock-runtime` ^3.758.0) |
| Default model | `anthropic.claude-3-haiku-20240307-v1:0` (env override) |
| Orchestration | `@langchain/langgraph` ^0.2.62 (minimal single-node graph) |

## Testing & Quality

| Tool | Purpose |
|------|---------|
| Vitest ^3.0.8 | Unit, API, component tests |
| @testing-library/react ^16.2.0 | Component tests |
| jsdom ^26.0.0 | DOM environment for `*.component.test.tsx` |
| eslint + eslint-config-next | `npm run lint` |

## Local Infrastructure

| Service | Definition |
|---------|------------|
| PostgreSQL | `docker-compose.yml` port `5440:5432`, DB `productivity_assistant` |

## Deployment Shape (inferred)

Single deployable Next.js application connecting to external PostgreSQL and AWS Bedrock. No Terraform/CDK or containerized app Dockerfile in application scope.