# Infrastructure Specification — u5-matcher-advisor

**Upstream:** `performance-design.md`, `security-design.md`, `scalability-design.md`, `reliability-design.md`, `observability-design.md`, `logical-components.md`, `components.md`, `functional-spec.md`, `contract-summary.md`.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Compute model | Existing local Next.js application | Matcher and advisor routes stay in the same process as the Employee Productivity Assistant. [Q1] [NFR1.1, NFR1.2, NFR7.1] |
| Networking topology | Local development server on localhost, with one outbound HTTPS call to the existing Gemini endpoint | No new ingress, VPC, or load balancer. Matcher and advisor stay same-origin. The advisor uses the existing Gemini integration. |
| Storage strategy | Existing local PostgreSQL 16 | A Prisma migration adds advisor runs, advisor decisions, and the insert-only AI log. Matcher results and advisor runs are not cached. Each request reads PostgreSQL. [performance-design.md] [NFR1.1, NFR9.1] |
| Environments | Local only | Delivery remains manual and local. |
| IaC approach | Existing Docker Compose for PostgreSQL and Prisma migrations for schema | No new cloud infrastructure. |
| Resource sizing | Existing local machine | About 50 projects, three window months, and about 10 rows per project-month. [NFR1.3] |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| PostgreSQL | database | Docker Compose `pgvector/pgvector:pg16`. The existing all-interface binding `5440:5432` is kept. Database name `productivity_assistant`. | Stores advisor runs, advisor decisions, and insert-only AI log entries. A unique constraint allows one decision per run. An index on user and start time supports the 5-runs-in-10-minutes count. `npm run db:migrate` applies that migration. `npm run db:push` is not used. Skill adjacency stays in the table already owned by projects and baseline. [NFR9.1] |
| Next.js | compute | `npm run dev`, or `npm run build` and `npm start` | Serves `GET /api/forecaster/matcher`, `POST /api/forecaster/advisor/runs`, and `POST /api/forecaster/advisor/runs/{runId}/decision`, plus the Reskill vs hire advisor screen. |
| Google Gemini | third-party API | Existing `invokeGemini`, `GEMINI_API_KEY`, and `GEMINI_MODEL`. The advisor call uses a 30-second timeout. | The matcher does not call Gemini. When `GEMINI_API_KEY` is unset, the advisor reports the draft unavailable and the matcher stays usable. The key is not logged. [NFR6.1, NFR8.1] |
| Contribution registry | shared in-process slot | Startup order is fixed in `src/lib/forecaster/register-contributions.ts`. After earlier units register their providers, this unit calls `registerAiLogProvider` with its AI log reader, then calls `registerMatcher` with C9 `matchSubmittedForecasts`. | Until `registerMatcher` runs, the matcher slot stays empty and the org report still loads with every filtered addition Unclassified. Access does not import this unit. |

## Startup

Every forecaster route and every forecaster page already calls `registerContributions()` before it uses the access module. Tests that exercise those routes or the matcher slot call the same function, or they register the needed providers directly.

`registerContributions()` keeps this order:

1. `registerOwnedProjectsProvider(listOwnedProjects)`
2. `registerProjectActivityProvider(projectActivityFromStore)`
3. `registerProjectMonthStatusProvider(listMonthStatuses)`
4. `registerNavigationCountProvider(navigationCountProvider)`
5. Seed contributors for projects and baseline, then monthly forecasting
6. `registerAiLogProvider` with this unit's insert-only AI log reader
7. `registerMatcher(matchSubmittedForecasts)`

This unit exports no separate bootstrap function. Code generation adds steps 6 and 7 to `registerContributions()` in that order. Access does not import this unit.

C10 owns `registerAiLogProvider(provider: (actorUserId: string) => Promise<AiLogEntry[]>)`. Contract C9 is `matchSubmittedForecasts(submitted: SubmittedForecast[]): Promise<MatcherResult>`. The matcher slot used at startup is the existing in-process registration:

```typescript
export function registerMatcher(
  provider: (submitted: SubmittedForecast[]) => Promise<MatcherResult>,
): void;
```

A later `registerMatcher` call replaces the earlier provider. A later `registerAiLogProvider` call replaces the earlier provider. If the registered matcher throws, the org report returns 503 and no report or CSV data. If the AI log provider throws, the AI log page returns 503 and no AI log data. Until step 7 runs, the matcher slot stays empty.
| Access module | shared authorization | Existing session and `authorizePage`. | Matcher and advisor routes call `authorizePage(userId, "advisor")`. These actions are org-wide and do not call `authorizeProject`. The AI log page stays owned by access and is System Admin only. [NFR2.2, NFR2.8] |
| Environment variables | secrets | Existing SESSION_SECRET, DATABASE_URL, GEMINI_API_KEY, and GEMINI_MODEL. | No new secret name is introduced. GEMINI_API_KEY stays in the local environment and is not committed. [NFR8.1] |

## Request path

Each matcher request starts one timer at route entry. The two-second budget is that end-to-end time: session check, `authorizePage`, active-project and submitted-forecast reads, matching, and the response. A successful matcher response is HTTP 200 with the matcher body. The local p95 counts those successful responses only. [performance-design.md] [NFR1.1, NFR1.4]

An unauthenticated request returns 401 and no matcher or advisor data. Only Management and System Admin can open these routes. A Project Manager and a signed-in user with no forecaster persona receive 403 and no data. A refused or unavailable response uses `application/problem+json`. [NFR2.1, NFR2.2, NFR2.3]

If `authorizePage` cannot complete because the access store is unavailable, the route returns 503 with `application/problem+json` and no data. [NFR5.2]

`GET /api/forecaster/matcher` loads active project ids once, then loads `listLatestSubmitted` for the three window months, then keeps only forecasts whose project id is in that active set. Drafts and inactive projects are omitted. Matching then runs in process. It does not loop one query per project. [NFR2.4, NFR1.3]

`POST /api/forecaster/advisor/runs` uses that same session check, `authorizePage(userId, "advisor")`, active-project id set, latest-submitted read, and filter before it builds the prompt. The prompt is built from that matcher result. It copies only aggregated counts, roles, technologies, and skills. Immediately before the Gemini call, the assembled prompt is checked against that allow-list and against the email and 10-digit scan used for forecast notes and skills. If either check fails, Gemini is not called, the run is unavailable, and no draft is stored. [security-design.md] [NFR2.4, NFR2.6, NFR2.10]

The 5 advisor runs in 10 minutes limit is keyed by the signed-in `userId` and counted from that user's advisor runs stored in PostgreSQL in the previous 10 minutes. The check and the insert of the new run happen in one database transaction before any Gemini call. The sixth run returns 429 and no draft. [NFR2.11, NFR6.2]

An advisor run builds the prompt, then calls Gemini with a 30-second timeout. When Gemini fails, times out, or returns output that is not a summary, recommendations, and training outline, the draft is unavailable within 30 seconds and the matcher stays usable. [NFR6.1, NFR5.3]

C9 `matchSubmittedForecasts` is a pure in-process function. It has no `userId` argument. It matches only the `SubmittedForecast[]` the caller passes. The org report calls C9 only after its own report-page authorization, and it passes only latest submitted forecasts of active projects. The org report caller enforces its own remaining time when it invokes the registered matcher. If that matcher does not finish within the remaining time, the org report returns 503 and no data. [NFR1.2]

`POST /api/forecaster/advisor/runs/{runId}/decision` records Accept, Accept with edits, or Reject only from a pending-review run with a valid draft. A later decision, or a decision on a run that is still drafting, unavailable, missing, or without a valid draft, returns 409 and stores nothing. Two decisions that arrive together leave one recorded decision. An edited draft, a draft shown for review, and every Accept or Accept with edits decision are scanned with the existing personal-data rule before storage. A match returns 400 and stores nothing. Forecast rows stay unchanged. [NFR2.7, NFR2.9, NFR6.3, NFR5.1]

An advisor run, edit, or decision and its AI log entry succeed or fail together. Before the first AI log write that holds prompt, tool calls, output, or edit text, those fields are scanned with the same personal-data rule. On a match, the run is unavailable, the matching payload is not stored, and the matcher stays usable. The AI log cannot be edited. [NFR5.1, NFR5.6, NFR2.9]

When the database fails, a matcher or advisor read returns 503 and no data. A failed load is not shown as an empty result. An empty matcher result stays distinct from a failed load. [NFR5.2, NFR5.4]

For this release, C5 OpenAPI is not the authoritative status list on these three paths. The authoritative sources are `functional-spec.md` and this request path. Those sources require matcher 503 on a database failure or an access-store failure, advisor-run 503 when Gemini fails or the draft is unavailable, decision 400 for personal data in an edited draft, and decision 409 when the run is already decided, still drafting, unavailable, missing, or without a valid draft. C5 currently lists 200, 401, and 403 on the matcher path, 200, 401, 403, 429, and 503 on the advisor run path, and 200, 400, 401, and 403 on the decision path. Clients treat every refused or unavailable response as `application/problem+json` with `type`, `title`, and `status`, and no matcher or advisor data. This unit does not edit `contract-summary.md`. The route tests in `cicd-pipeline.md` are the delivery check for the statuses C5 does not list.

These routes inherit the existing session cookie `epa_session` and its existing httpOnly, sameSite, and secure flags. This unit adds no separate cookie, no separate TLS terminator, and no separate database encryption control. [NFR2.1]

Skills on the advisor screen, and advisor draft text, are rendered as non-executable text. [NFR2.5]

The Reskill vs hire advisor screen meets WCAG 2.1 AA and works in current desktop Chrome, Edge, Firefox, and Safari. Those needs stay application behavior. [NFR3.1, NFR4.1]

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Next.js application | existing application | u1-access-personas through u5-matcher-advisor | Same-origin routes and the existing session |
| PostgreSQL | existing application | u1-access-personas through u5-matcher-advisor | Prisma is used by the owning units. This unit owns advisor runs, decisions, and the AI log. It reads active projects through the projects module and latest submitted forecasts through C8. |
| Gemini integration | existing application | u5-matcher-advisor | Existing `invokeGemini` and `GEMINI_API_KEY`. The matcher does not call Gemini. |
| Matcher slot | u4-tracker-report owns `registerMatcher` | u5-matcher-advisor registers C9 `matchSubmittedForecasts` | In-process slot. An empty slot still loads the report. |
| AI log slot | u1-access-personas owns C10 `registerAiLogProvider` | u5-matcher-advisor fills the provider. Access lists entries for a System Admin. | In-process registry. Only a System Admin can view the log. |
| Latest submitted forecasts | u3-monthly-forecast | u5-matcher-advisor | In-process `listLatestSubmitted`. This unit does not read forecast tables directly. |
| Active projects and adjacency | u2-projects-baseline | u5-matcher-advisor | In-process project reads and `listAdjacency`. Inactive projects are omitted from matching. |
| Access module | u1-access-personas | u5-matcher-advisor | `authorizePage` for advisor. |

## Assumptions & Open Questions

None.
