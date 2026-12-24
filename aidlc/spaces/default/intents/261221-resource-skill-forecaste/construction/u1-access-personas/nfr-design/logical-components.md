# Logical Components — u1-access-personas

**Upstream:** `functional-spec.md`, `contract-summary.md`, `tech-stack-decisions.md`.

## Component inventory

| Component | Responsibility |
|---|---|
| Access module | Session identity, stored persona, page and project authorization, landing path, forecast window |
| Ownership store | ProjectOwnership rows |
| Audit writer | Insert-only audit entries |
| Contribution registry | Owned-project names, project activity, AI log, tracker count, seed contributors |
| Access routes | `/api/forecaster/access`, users, ownership, audit, and AI log |
| Access screens | Users & roles, Audit & AI log, Access denied, and temporary placeholders |
| Shared forecaster UI | StatusChip, ConfirmationDialog, DataTable, FeedbackBanner |

## Isolation strategy

The access module does not import later forecaster units. The contribution registry is stored on `globalThis`, the same way the existing Prisma client is stored. `src/lib/forecaster/register-contributions.ts` imports each later unit's registration module and registers its contributions. Every forecaster route handler, every forecaster page, and the local seed command call that registration module before they use the access module. Each later unit adds its own import to `register-contributions.ts`. A failure in the access module fails closed for forecaster access. Existing productivity pages keep working. [NFR7.1]

## Mapping to infrastructure (later)

The access module uses the existing Next.js application and the existing local PostgreSQL database.
