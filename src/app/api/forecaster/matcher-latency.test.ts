import { beforeEach, describe, expect, it, vi } from "vitest";

const { requireSessionMock, access, projects, forecast } = vi.hoisted(() => ({
  requireSessionMock: vi.fn(),
  access: { authorizePage: vi.fn() },
  projects: { listActiveProjects: vi.fn(), listAdjacency: vi.fn() },
  forecast: { listLatestSubmitted: vi.fn() },
}));

vi.mock("@/lib/api/auth", () => ({
  requireSession: (...args: unknown[]) => requireSessionMock(...args),
}));
vi.mock("@/lib/logger", () => ({ log: vi.fn() }));
vi.mock("@/lib/forecaster/access", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/forecaster/access")>();
  return {
    ...actual,
    authorizePage: (...args: unknown[]) => access.authorizePage(...args),
  };
});
vi.mock("@/lib/forecaster/register-contributions", () => ({
  registerContributions: () => undefined,
}));
vi.mock("@/lib/forecaster/projects", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/forecaster/projects")>();
  return {
    ...actual,
    listActiveProjects: (...args: unknown[]) => projects.listActiveProjects(...args),
    listAdjacency: (...args: unknown[]) => projects.listAdjacency(...args),
  };
});
vi.mock("@/lib/forecaster/forecast", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/forecaster/forecast")>();
  return {
    ...actual,
    listLatestSubmitted: (...args: unknown[]) => forecast.listLatestSubmitted(...args),
  };
});

import { GET as getMatcher } from "./matcher/route";

const windowMonths = ["2027-01", "2027-02", "2027-03"] as const;

function buildFixture() {
  const catalogProjects = Array.from({ length: 50 }, (_, index) => ({
    id: `project-${index + 1}`,
    name: `Project ${index + 1}`,
  }));
  const submitted = catalogProjects.flatMap((project) =>
    windowMonths.map((month) => ({
      projectId: project.id,
      month,
      version: 1,
      status: "FINAL" as const,
      note: "",
      rows: Array.from({ length: 10 }, (_, rowIndex) => ({
        id: `${project.id}-${month}-${rowIndex}`,
        role: "DEV" as const,
        technologyId: "tech-java",
        skills: "",
        change: 1,
        probability: 80,
        reason: "NEW_PROJECT" as const,
      })),
    })),
  );
  return { catalogProjects, submitted };
}

function p95(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[18]!;
}

async function measure(times = 20): Promise<number[]> {
  const elapsed: number[] = [];
  for (let index = 0; index < times; index += 1) {
    const started = Date.now();
    const res = await getMatcher();
    if (res.status !== 200) throw new Error(`Expected 200, received ${res.status}`);
    elapsed.push(Date.now() - started);
  }
  return elapsed;
}

describe("matcher route latency", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const fixture = buildFixture();
    requireSessionMock.mockResolvedValue({
      user: { userId: "mgmt1", email: "mgmt@example.com", role: "employee" },
    });
    access.authorizePage.mockResolvedValue({
      ok: true,
      context: {
        user: { id: "mgmt1", email: "mgmt@example.com", displayName: "Mgmt", role: "employee" },
        persona: "MANAGEMENT",
        homePath: "/advisor",
        links: [],
        forecastWindow: { timeZone: "Asia/Kolkata", months: [...windowMonths] },
      },
    });
    projects.listActiveProjects.mockResolvedValue(fixture.catalogProjects);
    projects.listAdjacency.mockResolvedValue([]);
    forecast.listLatestSubmitted.mockResolvedValue(fixture.submitted);
  });

  it("keeps matcher p95 under 2000 ms over 20 HTTP 200 responses", async () => {
    const elapsed = await measure(20);
    expect(elapsed).toHaveLength(20);
    expect(p95(elapsed)).toBeLessThan(2000);
  });
});