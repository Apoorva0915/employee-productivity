# Reverse Engineering Timestamp

## Run Record

- Date: 2025-12-15
- Commit: 7336b88be39c5a32033990009043539845095dc5

## Scope of Analysis

```yaml
scope_version: 1
kind: partial
intent: productize-assistant
fingerprint: 13ba81b15a9f6aeb68f1e4c0fda3134087b18a5f
analyzed:
  paths:
    - src/
    - prisma/
    - package.json
    - package-lock.json
    - docker-compose.yml
    - next.config.ts
    - vitest.config.ts
    - tsconfig.json
    - next-env.d.ts
    - .env.example
  components:
    - Auth Service
    - Task Repository
    - Reminder Service
    - Summary Service
    - Email Service
    - Bedrock LangGraph Integration
    - Session Management
    - Database Client
    - API Auth Middleware
    - REST API Routes
    - React UI Pages
    - React UI Components
    - Date Utilities
    - Logger
shallow:
  paths: []
```