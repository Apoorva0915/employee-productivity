import type {
  AiLogEntry,
  MatcherResult,
  MonthStatusView,
  PrismaTransaction,
  ProjectActivity,
  SubmittedForecast,
} from "./types";

type OwnedProjectsProvider = (userId: string) => Promise<Array<{ id: string; name: string }>>;
type AiLogProvider = (actorUserId: string) => Promise<AiLogEntry[]>;
type NavigationCountProvider = (userId: string) => Promise<{ linkId: "tracker"; count: number } | null>;
type ProjectActivityProvider = (projectId: string) => Promise<ProjectActivity>;
type ProjectMonthStatusProvider = (projectIds: string[], months: string[]) => Promise<MonthStatusView[]>;
type MatcherProvider = (submitted: SubmittedForecast[]) => Promise<MatcherResult>;
type SeedContributor = { unit: string; seed: (tx: PrismaTransaction) => Promise<void> };

type Registry = {
  ownedProjects?: OwnedProjectsProvider;
  aiLog?: AiLogProvider;
  navigationCount?: NavigationCountProvider;
  projectActivity?: ProjectActivityProvider;
  monthStatus?: ProjectMonthStatusProvider;
  matcher?: MatcherProvider;
  seedContributors: SeedContributor[];
};

const globalForRegistry = globalThis as unknown as { forecasterRegistry?: Registry };

function registry(): Registry {
  if (!globalForRegistry.forecasterRegistry) {
    globalForRegistry.forecasterRegistry = { seedContributors: [] };
  }
  return globalForRegistry.forecasterRegistry;
}

export function registerOwnedProjectsProvider(provider: OwnedProjectsProvider): void {
  registry().ownedProjects = provider;
}

export function registerAiLogProvider(provider: AiLogProvider): void {
  registry().aiLog = provider;
}

export function registerNavigationCountProvider(provider: NavigationCountProvider): void {
  registry().navigationCount = provider;
}

export function registerProjectActivityProvider(provider: ProjectActivityProvider): void {
  registry().projectActivity = provider;
}

export function registerProjectMonthStatusProvider(provider: ProjectMonthStatusProvider): void {
  registry().monthStatus = provider;
}

export function registerMatcher(provider: MatcherProvider): void {
  registry().matcher = provider;
}

export function registerSeedContributor(contributor: SeedContributor): void {
  const current = registry().seedContributors.filter((item) => item.unit !== contributor.unit);
  current.push(contributor);
  registry().seedContributors = current;
}

export function contributions(): Readonly<Registry> {
  return registry();
}

export function resetContributionsForTests(): void {
  globalForRegistry.forecasterRegistry = { seedContributors: [] };
}
