import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireSessionMock, access, catalog } = vi.hoisted(() => ({
  requireSessionMock: vi.fn(),
  access: { authorizePage: vi.fn(), authorizeProject: vi.fn() },
  catalog: {
    listVisibleProjects: vi.fn(),
    getProjectBaseline: vi.fn(),
    listTechnologies: vi.fn(),
    resolveProjectActivity: vi.fn(),
  },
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
    authorizeProject: (...args: unknown[]) => access.authorizeProject(...args),
  };
});
vi.mock("@/lib/forecaster/register-contributions", () => ({
  registerContributions: () => undefined,
}));
vi.mock("@/lib/forecaster/projects", () => ({
  listVisibleProjects: (...args: unknown[]) => catalog.listVisibleProjects(...args),
  getProjectBaseline: (...args: unknown[]) => catalog.getProjectBaseline(...args),
  listTechnologies: (...args: unknown[]) => catalog.listTechnologies(...args),
  resolveProjectActivity: (...args: unknown[]) => catalog.resolveProjectActivity(...args),
  listOwnedProjects: vi.fn(),
  projectActivityFromStore: vi.fn(),
}));

import { GET as listProjects } from "./projects/route";
import { GET as getProject } from "./projects/[projectId]/route";
import { GET as listTechnologies } from "./technologies/route";

const context = {
  user: { id: "pm1", email: "pm@example.com", displayName: "PM", role: "employee" },
  persona: "PROJECT_MANAGER" as const,
  homePath: "/projects",
  links: [],
  forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
};

const projects = Array.from({ length: 50 }, (_, index) => ({
  id: `project-${index}`,
  name: `Project ${index}`,
}));

function p95(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[18]!;
}

async function measure(route: () => Promise<Response>, times = 20): Promise<number[]> {
  const elapsed: number[] = [];
  for (let index = 0; index < times; index += 1) {
    const started = Date.now();
    const res = await route();
    if (res.status !== 200) throw new Error(`Expected 200, received ${res.status}`);
    elapsed.push(Date.now() - started);
  }
  return elapsed;
}

describe("projects route latency", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireSessionMock.mockResolvedValue({ user: { userId: "pm1", email: "pm@example.com", role: "employee" } });
    access.authorizePage.mockResolvedValue({ ok: true, context });
    access.authorizeProject.mockResolvedValue({ ok: true, context });
    catalog.resolveProjectActivity.mockResolvedValue("active");
    catalog.listVisibleProjects.mockResolvedValue(projects);
    catalog.getProjectBaseline.mockResolvedValue({ id: "project-0", name: "Project 0", baseline: [] });
    catalog.listTechnologies.mockResolvedValue([{ id: "tech-java", name: "Java", skillSuggestions: [] }]);
  });

  it("keeps projects and baseline p95 under 1000 ms", async () => {
    expect(p95(await measure(() => listProjects()))).toBeLessThan(1000);
    expect(
      p95(
        await measure(() =>
          getProject(new NextRequest("http://localhost/api/forecaster/projects/project-0"), {
            params: Promise.resolve({ projectId: "project-0" }),
          }),
        ),
      ),
    ).toBeLessThan(1000);
  });

  it("keeps the technology list p95 under 1000 ms", async () => {
    expect(
      p95(await measure(() => listTechnologies(new NextRequest("http://localhost/api/forecaster/technologies")))),
    ).toBeLessThan(1000);
  });
});
