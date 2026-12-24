# Technology Stack

## Languages

| Language | Version | Use |
|---|---|---|
| TypeScript | declared `^5.8.2`, locked 5.9.3 | Application pages, routes, and domain modules |
| CSS | plain CSS | `src/app/globals.css` |
| SQL | PostgreSQL migrations | Prisma migrations |

`tsconfig.json` sets `strict: true`, `target: ES2017`, `moduleResolution: bundler`, and the `@/*` alias.

## Frameworks and Libraries

| Package | Declared | Locked | Purpose |
|---|---|---|---|
| next | `^15.1.0` | 15.5.29 | App Router pages and route handlers |
| react | `^19.0.0` | 19.3.1 | UI |
| react-dom | `^19.0.0` | 19.3.1 | React DOM rendering |
| @prisma/client | `^6.5.0` | 6.19.3 | Database client |
| prisma | `^6.5.0` | 6.19.3 | Schema generation and migrations |
| zod | `^3.24.2` | 3.25.76 | Request validation |
| iron-session | `^8.0.4` | 8.0.4 | Encrypted cookie sessions |
| bcryptjs | `^3.0.2` | 3.0.3 | Password hashing |
| @langchain/langgraph | `^0.2.62` | 0.2.74 | Narrative graph |
| @aws-sdk/client-bedrock-runtime | `^3.758.0` | 3.1190.0 | Bedrock InvokeModel |
| vitest | `^3.0.8` | 3.2.7 | Test runner |
| @testing-library/react | `^16.2.0` | 16.3.3 | Component tests |
| @testing-library/jest-dom | `^6.6.3` | 6.9.1 | DOM matchers |
| jsdom | `^26.0.0` | 26.1.0 | DOM test environment |
| @vitejs/plugin-react | `^4.3.4` | 4.7.0 | React transform for Vitest |
| eslint | `^9.22.0` | 9.39.5 | Linting |
| eslint-config-next | `^15.1.0` | 15.5.29 | Next.js ESLint rules |

## Persistence

PostgreSQL 16 is provided locally by the `pgvector/pgvector:pg16` image on host port 5440. The database name in Docker Compose is `productivity_assistant`. The pgvector extension is enabled, and no model uses a vector column.

## Build and Scripts

| Script | Command |
|---|---|
| `dev` | `next dev` |
| `build` | `prisma generate && next build` |
| `start` | `next start` |
| `lint` | `next lint` |
| `test` | `vitest run` |
| `db:migrate` | `prisma migrate deploy` |
| `db:push` | `prisma db push` |
| `postinstall` | `prisma generate` |

## Configuration

Environment variable names: `DATABASE_URL`, `SESSION_SECRET`, `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_REDIRECT_URI`, `NARRATIVE_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `BEDROCK_REGION`, `BEDROCK_MODEL_ID`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, `SMTP_USER`, `SMTP_PASS`, `DIGEST_JOB_TOKEN`.

`NARRATIVE_PROVIDER` defaults to Gemini. Any value other than `bedrock` selects Gemini.

Fonts Outfit and Fraunces are loaded with `next/font/google`.
