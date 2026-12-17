# Contract Design Questions

Pin contracts across the Unit DAG (u1–u7) and any external consumers (browser, digest scheduler). Same Next.js codebase; Units still need explicit boundaries for parallel Construction.

## Q1. [Architecture] Primary integration style between Units inside the monolith?

A. **Sync TypeScript module APIs** — provider Units export typed functions/ports; consumers import them (no HTTP between Units)
B. **Sync HTTP (Route Handlers)** — every inter-Unit call goes through `/api/...` even in-process
C. **Hybrid** — domain ports as typed modules; browser and digest worker use HTTP only at the edge
X. Other (please specify)

[Answer]: C

## Q2. [Architecture] Public/external API surface this release?

A. **Browser + secured digest job only** — App Router pages call REST APIs; cron/worker hits a privileged digest endpoint (or CLI entry)
B. **Browser APIs only** — digest worker is in-process library call (no external HTTP job surface)
C. **Also publish a partner/public OpenAPI** beyond the app UI (document as external consumer)
X. Other (please specify)

[Answer]: A

## Q3. [Architecture] Who owns the AccessControl authorize contract?

Other Units (tasks, reminders, summaries) must call allow/deny for user-scoped data.

A. **u2-foundation owns** a typed `authorize(actor, target, action)` (or equivalent) module contract; consumers depend on that package/API
B. **Each consumer embeds policy** — Foundation only owns relationship data; no shared authorize function
C. **HTTP middleware-only contract** — Foundation publishes middleware; domain Units never call authorize directly
X. Other (please specify)

[Answer]: A

## Q4. [Architecture] Digest worker → reminders contract?

u5-digest-worker depends on u4-reminders for send + ReminderRun.

A. **Typed library call** — worker invokes `runDailyDigest()` (or similar) exported by u4; auth for the process is env/service credential, not end-user session
B. **Internal HTTP** — worker POSTs to a secured `/api/jobs/digest` owned by u4 (or u5 owns route, calls u4)
C. **Message/queue** — worker publishes a job event; u4 consumer sends digests (AsyncAPI)
X. Other (please specify)

[Answer]: A

## Q5. [Architecture] Versioning / breaking-change policy for Unit contracts?

A. **Additive-only this release** — consumers ignore unknown fields; breaking changes require same-PR updates of all consumers (monorepo discipline)
B. **Explicit v1 path prefixes** on HTTP (`/api/v1/...`) even inside the monolith
C. **No formal versioning yet** — document shapes in contract-summary; revisit when a second deployable appears
X. Other (please specify)

[Answer]: A

## Q6. [Architecture] Error behaviour at Unit boundaries?

A. **Domain Result / typed errors** for module calls; HTTP maps to 401/403/404/422/500 with JSON `{ error: { code, message } }`
B. **Throw exceptions only** — HTTP layer catches and maps ad hoc
C. **HTTP Problem Details (RFC 7807)** for all edge APIs; modules use Result types internally
X. Other (please specify)

[Answer]: C
