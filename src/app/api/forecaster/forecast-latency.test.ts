import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { requireSessionMock, gate, forecast } = vi.hoisted(() => ({
  requireSessionMock: vi.fn(),
  gate: { requireForecastProject: vi.fn() },
  forecast: {
    openForecastMonth: vi.fn(),
    addForecastRows: vi.fn(),
    updateForecastRow: vi.fn(),
    removeForecastRow: vi.fn(),
    saveForecastNote: vi.fn(),
    submitForecastMonth: vi.fn(),
    reviseForecastMonth: vi.fn(),
    listMonthStatuses: vi.fn(),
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
  updateForecastRow: (...args: unknown[]) => forecast.updateForecastRow(...args),
  removeForecastRow: (...args: unknown[]) => forecast.removeForecastRow(...args),
  saveForecastNote: (...args: unknown[]) => forecast.saveForecastNote(...args),
  submitForecastMonth: (...args: unknown[]) => forecast.submitForecastMonth(...args),
  reviseForecastMonth: (...args: unknown[]) => forecast.reviseForecastMonth(...args),
  listMonthStatuses: (...args: unknown[]) => forecast.listMonthStatuses(...args),
}));
vi.mock("@/lib/forecaster/access", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/forecaster/access")>();
  return {
    ...actual,
    authorizePage: vi.fn(async () => ({
      ok: true,
      context: {
        user: { id: "pm1", email: "pm@example.com", displayName: "PM", role: "employee" },
        persona: "PROJECT_MANAGER",
        homePath: "/projects",
        links: [],
        forecastWindow: { timeZone: "Asia/Kolkata", months: ["2027-01", "2027-02", "2027-03"] },
      },
    })),
  };
});
vi.mock("@/lib/forecaster/projects", () => ({
  listVisibleProjects: vi.fn(async () =>
    Array.from({ length: 50 }, (_, index) => ({ id: `project-${index}`, name: `Project ${index}` })),
  ),
}));

import { GET as openMonth } from "./projects/[projectId]/forecast/[month]/route";
import { POST as addRows } from "./projects/[projectId]/forecast/[month]/rows/route";
import { DELETE as removeRow, PUT as updateRow } from "./projects/[projectId]/forecast/[month]/rows/[rowId]/route";
import { PUT as saveNote } from "./projects/[projectId]/forecast/[month]/draft/route";
import { POST as submitMonth } from "./projects/[projectId]/forecast/[month]/submit/route";
import { POST as reviseMonth } from "./projects/[projectId]/forecast/[month]/revise/route";
import { GET as listProjects } from "./projects/route";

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
  status: "DRAFT_ONLY",
  editable: true,
  revision: 1,
  version: 1,
  versionStatus: "DRAFT",
  note: "",
  rows: Array.from({ length: 10 }, (_, index) => ({
    id: `row-${index}`,
    role: "DEV",
    technologyId: "tech-java",
    skills: "",
    change: 1,
    probability: 80,
    reason: "NEW_PROJECT",
  })),
  roleTotals: [],
};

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

describe("forecast route latency", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireSessionMock.mockResolvedValue({ user: { userId: "pm1", email: "pm@example.com", role: "employee" } });
    gate.requireForecastProject.mockResolvedValue({ ok: true, context, canEdit: true });
    forecast.openForecastMonth.mockResolvedValue(monthPayload);
    forecast.addForecastRows.mockResolvedValue(monthPayload);
    forecast.updateForecastRow.mockResolvedValue(monthPayload);
    forecast.removeForecastRow.mockResolvedValue(monthPayload);
    forecast.saveForecastNote.mockResolvedValue(monthPayload);
    forecast.submitForecastMonth.mockResolvedValue(monthPayload);
    forecast.reviseForecastMonth.mockResolvedValue(monthPayload);
    forecast.listMonthStatuses.mockResolvedValue(
      Array.from({ length: 50 }, (_, index) =>
        ["2027-01", "2027-02", "2027-03"].map((month) => ({
          projectId: `project-${index}`,
          month,
          status: "NOT_STARTED",
        })),
      ).flat(),
    );
  });

  it("keeps opening a forecast month p95 under 1000 ms", async () => {
    expect(
      p95(
        await measure(() =>
          openMonth(new NextRequest("http://localhost/api/forecaster/projects/project-phoenix/forecast/2027-02"), {
            params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02" }),
          }),
        ),
      ),
    ).toBeLessThan(1000);
  });

  it("keeps add, edit, remove, note, submit, and revise p95 under 1000 ms", async () => {
    expect(
      p95(
        await measure(() =>
          addRows(
            new NextRequest("http://localhost/api/forecaster/projects/project-phoenix/forecast/2027-02/rows", {
              method: "POST",
              body: JSON.stringify({
                revision: 1,
                rows: [{ role: "DEV", technologyId: "tech-java", skills: "", change: 1, probability: 80, reason: "NEW_PROJECT" }],
              }),
            }),
            { params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02" }) },
          ),
        ),
      ),
    ).toBeLessThan(1000);
    expect(
      p95(
        await measure(() =>
          updateRow(
            new NextRequest("http://localhost/api/forecaster/projects/project-phoenix/forecast/2027-02/rows/row-0", {
              method: "PUT",
              body: JSON.stringify({
                revision: 1,
                row: { role: "DEV", technologyId: "tech-java", skills: "", change: 1, probability: 90, reason: "NEW_PROJECT" },
              }),
            }),
            { params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02", rowId: "row-0" }) },
          ),
        ),
      ),
    ).toBeLessThan(1000);
    expect(
      p95(
        await measure(() =>
          removeRow(
            new NextRequest(
              "http://localhost/api/forecaster/projects/project-phoenix/forecast/2027-02/rows/row-0?revision=1",
              { method: "DELETE" },
            ),
            { params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02", rowId: "row-0" }) },
          ),
        ),
      ),
    ).toBeLessThan(1000);
    expect(
      p95(
        await measure(() =>
          saveNote(
            new NextRequest("http://localhost/api/forecaster/projects/project-phoenix/forecast/2027-02/draft", {
              method: "PUT",
              body: JSON.stringify({ revision: 1, note: "" }),
            }),
            { params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02" }) },
          ),
        ),
      ),
    ).toBeLessThan(1000);
    expect(
      p95(
        await measure(() =>
          submitMonth(
            new NextRequest("http://localhost/api/forecaster/projects/project-phoenix/forecast/2027-02/submit", {
              method: "POST",
              body: JSON.stringify({ revision: 1 }),
            }),
            { params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02" }) },
          ),
        ),
      ),
    ).toBeLessThan(1000);
    expect(
      p95(
        await measure(() =>
          reviseMonth(
            new NextRequest("http://localhost/api/forecaster/projects/project-phoenix/forecast/2027-02/revise", {
              method: "POST",
            }),
            { params: Promise.resolve({ projectId: "project-phoenix", month: "2027-02" }) },
          ),
        ),
      ),
    ).toBeLessThan(1000);
  });

  it("keeps the month-status project list p95 under 1000 ms", async () => {
    expect(p95(await measure(() => listProjects()))).toBeLessThan(1000);
  });
});
