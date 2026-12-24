import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireSessionMock, gate, forecast } = vi.hoisted(() => ({
  requireSessionMock: vi.fn(),
  gate: { requireForecastProject: vi.fn() },
  forecast: {
    openForecastMonth: vi.fn(),
    addForecastRows: vi.fn(),
    submitForecastMonth: vi.fn(),
  },
}));

vi.mock("@/lib/api/auth", () => ({
  requireSession: (...args: unknown[]) => requireSessionMock(...args),
}));
vi.mock("@/lib/logger", () => ({ log: vi.fn() }));
vi.mock("@/lib/forecaster/register-contributions", () => ({
  registerContributions: () => undefined,
}));
vi.mock("@/lib/forecaster/forecast-http", () => ({
  requireForecastProject: (...args: unknown[]) => gate.requireForecastProject(...args),
  canEditForecasts: (persona: string) => persona === "PROJECT_MANAGER" || persona === "SYSTEM_ADMIN",
}));
vi.mock("@/lib/forecaster/forecast", () => ({
  openForecastMonth: (...args: unknown[]) => forecast.openForecastMonth(...args),
  addForecastRows: (...args: unknown[]) => forecast.addForecastRows(...args),
  submitForecastMonth: (...args: unknown[]) => forecast.submitForecastMonth(...args),
  updateForecastRow: vi.fn(),
  removeForecastRow: vi.fn(),
  saveForecastNote: vi.fn(),
  reviseForecastMonth: vi.fn(),
}));

import { GET as openMonth } from "./projects/[projectId]/forecast/[month]/route";
import { POST as addRows } from "./projects/[projectId]/forecast/[month]/rows/route";
import { POST as submitMonth } from "./projects/[projectId]/forecast/[month]/submit/route";
import { ForecastUnavailableError, AccessConflictError, AccessInputError } from "@/lib/forecaster/types";

const context = {
  user: { id: "pm1", email: "pm@example.com", displayName: "PM", role: "employee" },
  persona: "PROJECT_MANAGER",
  homePath: "/projects",
  links: [],
  forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
};

const monthPayload = {
  projectId: "project-phoenix",
  month: "2027-02",
  status: "NOT_STARTED",
  editable: true,
  revision: 0,
  version: 1,
  versionStatus: "DRAFT",
  note: "",
  rows: [],
  roleTotals: [],
};

function okGate(canEdit = true) {
  gate.requireForecastProject.mockResolvedValue({ ok: true, context, canEdit });
}

describe("forecast API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireSessionMock.mockResolvedValue({ user: { userId: "pm1" } });
    okGate();
    forecast.openForecastMonth.mockResolvedValue(monthPayload);
  });

  it("returns 401 when unauthenticated", async () => {
    gate.requireForecastProject.mockResolvedValue({
      ok: false,
      response: new Response(null, { status: 401 }),
    });
    const res = await openMonth(new NextRequest("http://localhost"), {
      params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02" }),
    });
    expect(res.status).toBe(401);
  });

  it("returns 403 for Management on a write", async () => {
    gate.requireForecastProject.mockResolvedValue({
      ok: false,
      response: new Response(JSON.stringify({ status: 403 }), { status: 403 }),
    });
    const res = await addRows(
      new NextRequest("http://localhost", {
        method: "POST",
        body: JSON.stringify({ revision: 0, rows: [] }),
      }),
      { params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02" }) },
    );
    expect(res.status).toBe(403);
  });

  it("returns 404 for System Admin on an inactive project before forecast data", async () => {
    gate.requireForecastProject.mockResolvedValue({
      ok: false,
      response: new Response(JSON.stringify({ status: 404 }), { status: 404 }),
    });
    const res = await openMonth(new NextRequest("http://localhost"), {
      params: Promise.resolve({ projectId: "inactive", month: "2027-02" }),
    });
    expect(res.status).toBe(404);
    expect(forecast.openForecastMonth).not.toHaveBeenCalled();
  });

  it("opens a forecast month", async () => {
    const res = await openMonth(new NextRequest("http://localhost"), {
      params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02" }),
    });
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual(monthPayload);
  });

  it("returns 409 for a stale save", async () => {
    forecast.addForecastRows.mockRejectedValue(new AccessConflictError("stale"));
    const res = await addRows(
      new NextRequest("http://localhost", {
        method: "POST",
        body: JSON.stringify({
          revision: 0,
          rows: [{ role: "DEV", technologyId: "t", change: 1, probability: 80, reason: "NEW_PROJECT" }],
        }),
      }),
      { params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02" }) },
    );
    expect(res.status).toBe(409);
  });

  it("returns 400 for personal data", async () => {
    forecast.addForecastRows.mockRejectedValue(new AccessInputError("Personal data"));
    const res = await addRows(
      new NextRequest("http://localhost", {
        method: "POST",
        body: JSON.stringify({
          revision: 0,
          rows: [
            {
              role: "DEV",
              technologyId: "t",
              skills: "user@example.com",
              change: 1,
              probability: 80,
              reason: "NEW_PROJECT",
            },
          ],
        }),
      }),
      { params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02" }) },
    );
    expect(res.status).toBe(400);
  });

  it("returns 503 on database failure without opening data", async () => {
    forecast.openForecastMonth.mockRejectedValue(new ForecastUnavailableError());
    const res = await openMonth(new NextRequest("http://localhost"), {
      params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02" }),
    });
    expect(res.status).toBe(503);
  });

  it("submits a month", async () => {
    forecast.submitForecastMonth.mockResolvedValue({ ...monthPayload, status: "SUBMITTED", versionStatus: "FINAL" });
    const res = await submitMonth(
      new NextRequest("http://localhost", { method: "POST", body: JSON.stringify({ revision: 0 }) }),
      { params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02" }) },
    );
    expect(res.status).toBe(200);
  });
});