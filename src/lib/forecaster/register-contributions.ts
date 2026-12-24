import {
  registerAiLogProvider,
  registerMatcher,
  registerNavigationCountProvider,
  registerOwnedProjectsProvider,
  registerProjectActivityProvider,
  registerProjectMonthStatusProvider,
  registerSeedContributor,
} from "./registry";
import { listAiLogEntries } from "./advisor-store";
import { matchSubmittedForecasts } from "./matcher";
import { seedForecastDemo } from "./forecast-seed";
import { listMonthStatuses } from "./forecast";
import { seedProjectCatalog } from "./project-seed";
import { navigationCountProvider } from "./report";
import { listOwnedProjects, projectActivityFromStore } from "./projects";

/**
 * Later forecaster units add their registration imports here.
 * Every forecaster route, forecaster page, existing signed-in page,
 * and the local seed command call this before using the access module.
 */
export function registerContributions(): void {
  registerOwnedProjectsProvider(listOwnedProjects);
  registerProjectActivityProvider(projectActivityFromStore);
  registerProjectMonthStatusProvider(listMonthStatuses);
  registerNavigationCountProvider(navigationCountProvider);
  registerSeedContributor({ unit: "u2-projects-baseline", seed: seedProjectCatalog });
  registerSeedContributor({ unit: "u3-monthly-forecast", seed: seedForecastDemo });
  registerAiLogProvider(listAiLogEntries);
  registerMatcher(matchSubmittedForecasts);
}