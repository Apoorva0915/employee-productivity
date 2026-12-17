# Dependencies

## External npm Dependencies (runtime)

| Package | Version | Used by |
|---------|---------|---------|
| next | ^15.1.0 | App shell, API routes, build |
| react / react-dom | ^19.0.0 | Client pages and components |
| @prisma/client | ^6.5.0 | All persistence |
| bcryptjs | ^3.0.2 | Auth Service |
| iron-session | ^8.0.4 | Session Management |
| zod | ^3.24.2 | API body validation |
| @aws-sdk/client-bedrock-runtime | ^3.758.0 | Bedrock LangGraph Integration |
| @langchain/langgraph | ^0.2.62 | Bedrock LangGraph Integration |

## External npm Dependencies (development)

| Package | Version | Purpose |
|---------|---------|---------|
| prisma | ^6.5.0 | CLI generate/migrate |
| typescript | ^5.8.2 | Typecheck |
| vitest | ^3.0.8 | Test runner |
| @vitejs/plugin-react | ^4.3.4 | Vitest React support |
| @testing-library/react / jest-dom | ^16.2.0 / ^6.6.3 | Component tests |
| jsdom | ^26.0.0 | DOM test env |
| eslint, eslint-config-next | ^9.22.0 / ^15.1.0 | Lint |
| @types/* | various | TypeScript typings |

## Internal Module Graph (logical)

```
REST API Routes
  → API Auth Middleware → Session Management
  → Auth Service → Database Client
  → Task Repository → Database Client, Date Utilities
  → Reminder Service → Task Repository, Email Service, Database Client
  → Summary Service → Database Client, Date Utilities, Bedrock LangGraph Integration

React UI Pages
  → React UI Components
  → fetch → REST API Routes
  → Date Utilities (client bundle)
```

## External Services

| Service | Connection | Required |
|---------|------------|----------|
| PostgreSQL | `DATABASE_URL` | Yes |
| AWS Bedrock | Region + model ID + AWS credentials | For AI narrative (optional degradation) |
| SMTP | Documented in `.env.example` only | No (not implemented) |

## Dependency Observations

- **Transitive**: LangGraph pulls `@langchain/core` and related packages (large install footprint for one invoke node).
- **Unused capacity**: pgvector Docker image and Prisma `vector` extension have no application-level consumer yet.
- **Lockfile**: `package-lock.json` present for reproducible npm installs.
- **No monorepo**: Single `package.json` at workspace root; no workspaces.