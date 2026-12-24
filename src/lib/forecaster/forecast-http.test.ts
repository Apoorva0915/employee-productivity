import { beforeEach, describe, expect, it, vi } from "vitest";

const { access, activity, projectAccess } = vi.hoisted(() => ({
  access: { requireForecasterAccess: vi.fn() },
  activity: { resolveProjectActivity: vi.fn() },
  projectAccess: { authorizeProject: vi.fn() },
}));

vi.mock("./http", () => ({
  requireForecasterAccess: (...args: unknown[]) => access.requireForecasterAccess(...args),
  forecasterError: (err: unknown) =>
    new Response(JSON.stringify({ status: 503 }), { status: 503 }),
}));
vi.mock("./projects", () => ({
  resolveProjectActivity: (...args: unknown[]) => activity.resolveProjectActivity(...args),
}));
vi.mock("./access", () => ({
  authorizeProject: (...args: unknown[]) => projectAccess.authorizeProject(...args),
}));

import { requireForecastProject } from "./forecast-http";
import { CatalogUnavailableError } from "./types";

const admin = {
  user: { id: "admin1", email: "admin@example.com", displayName: "Admin", role: "pilot_admin" },
  persona: "SYSTEM_ADMIN",
  homePath: "/users",
  links: [],
  forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
};

describe("forecast project gate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    access.requireForecasterAccess.mockResolvedValue({ ok: true, context: admin });
    activity.resolveProjectActivity.mockResolvedValue("active");
    projectAccess.authorizeProject.mockResolvedValue({ ok: true, context: admin });
  });

  it("returns 404 for System Admin on an inactive project before authorizeProject", async () => {
    activity.resolveProjectActivity.mockResolvedValue("inactive");
    const result = await requireForecastProject("inactive", "view");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(404);
    expect(projectAccess.authorizeProject).not.toHaveBeenCalled();
    const body = await result.response.json();
    expect(body).not.toHaveProperty("rows");
  });

  it("returns 403 when Management writes a forecast", async () => {
    access.requireForecasterAccess.mockResolvedValue({
      ok: true,
      context: { ...admin, persona: "MANAGEMENT", user: { ...admin.user, id: "mgmt1", role: "employee" } },
    });
    projectAccess.authorizeProject.mockResolvedValue({
      ok: true,
      context: { ...admin, persona: "MANAGEMENT" },
    });
    const result = await requireForecastProject("project-phoenix", "edit");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(403);
  });

  it("returns 403 when the caller has no forecaster persona", async () => {
    access.requireForecasterAccess.mockResolvedValue({
      ok: false,
      response: new Response(null, { status: 403 }),
    });
    const result = await requireForecastProject("project-phoenix", "view");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(403);
    expect(activity.resolveProjectActivity).not.toHaveBeenCalled();
  });

  it("returns 503 when the activity provider fails", async () => {
    activity.resolveProjectActivity.mockRejectedValue(new CatalogUnavailableError());
    const result = await requireForecastProject("project-phoenix", "view");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.response.status).toBe(503);
    expect(projectAccess.authorizeProject).not.toHaveBeenCalled();
  });
});
