# Practices Discovery Evidence

## Sources inspected

- Reverse Engineering codekb: business-overview, architecture, code-structure, technology-stack, dependencies, code-quality-assessment
- Repo: `package.json`, `tsconfig.json`, `docker-compose.yml`, Vitest layout, absence of `.github/workflows` and Prettier config
- Git: current branch `master`
- Org defaults: `aidlc/spaces/default/memory/org.md`
- Team memory: empty practice sections in `team.md`

## Interview decisions

| Area | Choice | Meaning |
|------|--------|---------|
| Way of Working | Q1 B | Integration branch `main`; changes by pull request |
| Walking Skeleton | Q2 A | No walking-skeleton ceremony |
| Testing Posture | Q3 A | Methodology `test-after`; layer then tests |
| Deployment | Q4 A | Manual/local for now; no deploy cadence affirmed |
| Code Style | Q5 B | Adopt Prettier + keep Next ESLint |

## Unresolved / follow-ups (not blocking affirmation)

- Physical rename of git default branch from `master` to `main` is an ops task, not affirmed by this stage alone
- When to introduce CI, coverage floors, E2E, and staging deploys remains open until a later intent or practices re-run
