# Security Design — u7-ops

**Upstream:** `security-requirements.md` (NFR4.1–NFR4.5), `functional-spec.md`, C5, NFR4.

## Defense in depth (ops layer)

| Layer | U7 control |
|-------|------------|
| Minimal disclosure | Health body = `{ status, database }` only (NFR4.1); never echo Prisma/driver errors to clients. |
| Open probe | `/api/health` bypasses session requirement (NFR4.2); document as intentional for LB/operators. |
| Log hygiene | Helper accepts structured meta; callers must not pass secrets; prefer error codes/messages without tokens (NFR4.3). |
| Credentials | Probe uses env-configured Prisma/`DATABASE_URL` only (NFR4.4). |
| Least privilege surface | Health is GET-only, no mutations, no user listing (NFR4.5). |

## Session middleware bypass

If global auth middleware is introduced by U2, **exclude** `/api/health` from session enforcement so NFR4.2 / BR7.3 hold. U7 owns the health route; U2 owns middleware — contract: health remains public read.

## SESSION_SECRET

Fail-closed missing secret is **out of U7** (u2-foundation / AC7.1.3). Security design here only ensures ops endpoints do not invent insecure session defaults.

## Threat → control map

| Threat | Control |
|--------|---------|
| Info leak via health | NFR4.1 minimal JSON |
| Secret in logs | NFR4.3 redaction / caller discipline |
| Credential in source | NFR4.4 env-only |
| Abuse as control plane | NFR4.5 read-only |
