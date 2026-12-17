# Architecture Decision Records — Domain Design

## ADR-001: Product building-block decomposition

### Context
The POC is a layered Next.js monolith with Auth, Task Repository, Reminder, Summary, and open multi-user viewing. Productization adds SSO, manager→reportee RBAC, scheduled digests, and foundation ops. We needed a decomposition that maps the inventory without freezing deployment topology.

### Decision
Adopt named product components: IdentityAuth, AccessControl, OrgHierarchy, TaskManagement, ReminderDigest, WorkSummary, OpsFoundation, and WebApp — mapping/refactoring POC modules into these blocks.

### Consequences
- **Positive:** Clear ownership for new FR4/FR5 concerns; Units Generation can still ship as one deployable.
- **Negative:** More rename/refactor work than “grow Auth/Task in place.”
- **Neutral:** Deployment style (modular monolith vs services) remains open.

### Alternatives Rejected
- Extend POC names with only thin OrgRelationship — under-names AccessControl and SSO growth.
- Minimal delta (AccessControl + harden Auth only) — leaves Reminder/Summary ownership and SSO fuzzy.

## ADR-002: Dedicated AccessControl for user-scoped authorization

### Context
FR4 and US5.x require self access, manager view of reportees, and peer denial on every user-scoped API. The POC accepted arbitrary `userId` query overrides.

### Decision
AccessControl is the sole policy component. TaskManagement, ReminderDigest, and WorkSummary call it for allow/deny; no open userId override.

### Consequences
- **Positive:** One place to change RBAC; harder to reintroduce open visibility.
- **Negative:** Every user-scoped path must take an explicit authorize step (discipline cost).
- **Neutral:** Exact API shape (middleware helper vs service method) is for Contract/Functional Design.

### Alternatives Rejected
- Encode checks inside each domain service — duplication and drift risk.
- HTTP middleware only — domain services remain callable without policy.

## ADR-003: OrgHierarchy owns manager↔reportee relationships

### Context
US6.1 needs assign/remove of reportees for pilot admin, with seed and UI sharing the same authz evaluation.

### Decision
OrgHierarchy owns the ManagerReportee entity. AccessControl reads it; IdentityAuth owns User only.

### Consequences
- **Positive:** Org chart changes without touching credentials or policy code.
- **Negative:** Extra component and join for authz hot paths (acceptable at pilot scale).
- **Neutral:** Cardinality and unique constraints land in Functional Design.

### Alternatives Rejected
- `reportsTo` on User — mixes identity with org structure; awkward many-reportees modeling.
- Relationships inside AccessControl — conflates policy with master data.

## ADR-004: Single IdentityAuth for local auth and SSO

### Context
FR5 requires hardened local accounts and SSO in one release, with same-email linking to one identity (US1.3).

### Decision
One IdentityAuth component owns local credentials, lockout, session bind, SSO adapters, and email-based linking.

### Consequences
- **Positive:** One User aggregate and one session model for both paths.
- **Negative:** Component grows to cover IdP quirks; IdP choice (Cognito vs generic OIDC) still open in NFR/design.
- **Neutral:** Exact IdP product is an external_dependency detail, not a second component.

### Alternatives Rejected
- Separate SsoBridge — extra hop for linking without a clear second aggregate.
- IdP-first session binder with thin local path — conflicts with first-class local register/login ACs.

## ADR-005: Digest job lives inside ReminderDigest

### Context
US3.2 requires daily 09:00 UTC digests, real email, ReminderRun audit, and forbidding arbitrary users from triggering blast sends.

### Decision
ReminderDigest owns in-app reminders, email digests, ReminderRun, and the secured job entrypoint.

### Consequences
- **Positive:** One owner for reminder cadence and job security; simpler Unit planning.
- **Negative:** Component mixes interactive and batch concerns (acceptable until scale demands split).
- **Neutral:** Cron/platform scheduler remains an ops concern outside the component catalogue.

### Alternatives Rejected
- Separate DigestScheduler — premature split for one secured cron.
- Middleware-only on existing Reminder API — weak ownership of ReminderRun and send semantics.

## ADR-006: WebApp is a catalogue component

### Context
Refined mockups define auth, tasks (picker, inline edit), summaries, and admin assign. Domain Design catalogues code we write; UI has interaction logic but no domain entities.

### Decision
Include WebApp (App Router presentation) as a component with no entities; it depends on domain components via APIs.

### Consequences
- **Positive:** Mockup-backed flows stay visible in architecture and Units.
- **Negative:** Catalogue mixes presentation with domain; must not invent UI-owned entities.
- **Neutral:** Route Handlers may sit with WebApp or beside services in later design.

### Alternatives Rejected
- Presentation-only omission from catalogue — weaker handoff from mockups to Units.
