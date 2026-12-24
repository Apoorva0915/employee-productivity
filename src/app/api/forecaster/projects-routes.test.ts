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
import { CatalogUnavailableError } from "@/lib/forecaster/types";

const context = {
  user: { id: "pm1", email: "pm@example.com", displayName: "PM", role: "employee" },
  persona: "PROJECT_MANAGER",
  homePath: "/projects",
  links: [],
  forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
};

function req(url: string) {
  return new NextRequest(url);
}

describe("projects API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireSessionMock.mockResolvedValue({ user: { userId: "pm1", email: "pm@example.com", role: "employee" } });
    access.authorizePage.mockResolvedValue({ ok: true, context });
    access.authorizeProject.mockResolvedValue({ ok: true, context });
    catalog.resolveProjectActivity.mockResolvedValue("active");
  });

  it("returns 401 when the session is missing", async () => {
    requireSessionMock.mockResolvedValue({ response: new Response(null, { status: 401 }) });
    expect((await listProjects()).status).toBe(401);
  });

  it("returns visible projects", async () => {
    catalog.listVisibleProjects.mockResolvedValue([{ id: "p1", name: "Phoenix" }]);
    const res = await listProjects();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ projects: [{ id: "p1", name: "Phoenix" }] });
  });

  it("returns 403 when the persona cannot open projects", async () => {
    access.authorizePage.mockResolvedValue({ ok: false, status: 403, detail: "denied" });
    expect((await listProjects()).status).toBe(403);
  });

  it("returns 404 for an unknown project before authorize for every persona", async () => {
    catalog.resolveProjectActivity.mockResolvedValue("unknown");
    const res = await getProject(req("http://localhost/api/forecaster/projects/missing"), {
      params: Promise.resolve({ projectId: "missing" }),
    });
    expect(res.status).toBe(404);
    expect(access.authorizeProject).not.toHaveBeenCalled();
    await expect(res.json()).resolves.toMatchObject({ status: 404 });
  });

  it("returns 403 for another Project Manager's project", async () => {
    access.authorizeProject.mockResolvedValue({ ok: false, status: 403, detail: "not owned" });
    const res = await getProject(req("http://localhost/api/forecaster/projects/other"), {
      params: Promise.resolve({ projectId: "other" }),
    });
    expect(res.status).toBe(403);
    expect(catalog.getProjectBaseline).not.toHaveBeenCalled();
  });

  it("returns a project baseline", async () => {
    catalog.getProjectBaseline.mockResolvedValue({ id: "p1", baseline: [] });
    const res = await getProject(req("http://localhost/api/forecaster/projects/p1"), {
      params: Promise.resolve({ projectId: "p1" }),
    });
    expect(res.status).toBe(200);
  });

  it("returns technologies for the catalog and for a named project", async () => {
    catalog.listTechnologies.mockResolvedValue([{ id: "t1", name: "Java", skillSuggestions: [] }]);
    const catalogOnly = await listTechnologies(req("http://localhost/api/forecaster/technologies"));
    expect(catalogOnly.status).toBe(200);
    expect(catalog.resolveProjectActivity).not.toHaveBeenCalled();

    catalog.resolveProjectActivity.mockResolvedValueOnce("inactive");
    const named = await listTechnologies(
      req("http://localhost/api/forecaster/technologies?projectId=inactive"),
    );
    expect(named.status).toBe(404);
  });

  it("returns 503 when the catalog read fails", async () => {
    catalog.listVisibleProjects.mockRejectedValue(new CatalogUnavailableError());
    const res = await listProjects();
    expect(res.status).toBe(503);
    await expect(res.json()).resolves.toMatchObject({ status: 503 });
  });
});