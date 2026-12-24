import { beforeEach, describe, expect, it, vi } from "vitest";

const { listAdjacencyMock } = vi.hoisted(() => ({
  listAdjacencyMock: vi.fn(),
}));

vi.mock("./projects", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./projects")>();
  return {
    ...actual,
    listAdjacency: (...args: unknown[]) => listAdjacencyMock(...args),
    listActiveProjects: vi.fn(),
  };
});

import {
  activeSubmitted,
  matchPeople,
  matchSubmittedForecasts,
  matcherIsEmpty,
} from "./matcher";
import type { SubmittedForecast } from "./types";

const windowMonths = ["2027-01", "2027-02", "2027-03"];

const adjacency = [
  {
    fromTechnologyId: "tech-java",
    toTechnologyId: "tech-dotnet",
    effortDays: 14,
    difficulty: "Medium" as const,
  },
];

function forecast(
  projectId: string,
  month: string,
  rows: SubmittedForecast["rows"],
): SubmittedForecast {
  return {
    projectId,
    month,
    version: 1,
    status: "FINAL",
    note: "",
    rows,
  };
}

function row(
  id: string,
  role: "TL" | "DEV" | "QA" | "BA" | "SM",
  technologyId: string,
  change: number,
  skills = "",
) {
  return {
    id,
    role,
    technologyId,
    skills,
    change,
    probability: 80,
    reason: "NEW_PROJECT" as const,
  };
}

describe("matchPeople", () => {
  it("prefers Redeploy over Reskill, Unclassified, and Hire", () => {
    const submitted = [
      forecast("project-a", "2027-01", [
        row("r1", "DEV", "tech-java", 1),
        row("r2", "DEV", "tech-java", -1),
      ]),
    ];
    const result = matchPeople(submitted, windowMonths, adjacency);
    expect(result.pairs).toHaveLength(1);
    expect(result.pairs[0]?.label).toBe("REDEPLOY");
    expect(result.leftoverReleases).toHaveLength(0);
  });

  it("labels Reskill with adjacency effort and difficulty", () => {
    const submitted = [
      forecast("project-a", "2027-01", [
        row("d1", "DEV", "tech-dotnet", 1),
        row("s1", "DEV", "tech-java", -1),
      ]),
    ];
    const result = matchPeople(submitted, windowMonths, adjacency);
    expect(result.pairs[0]).toMatchObject({
      label: "RESKILL",
      effortDays: 14,
      difficulty: "Medium",
      source: expect.objectContaining({ technologyId: "tech-java" }),
    });
  });

  it("labels Unclassified when no adjacency edge exists", () => {
    const submitted = [
      forecast("project-a", "2027-01", [
        row("d1", "DEV", "tech-python", 1),
        row("s1", "DEV", "tech-java", -1),
      ]),
    ];
    const result = matchPeople(submitted, windowMonths, adjacency);
    expect(result.pairs[0]?.label).toBe("UNCLASSIFIED");
  });

  it("labels Hire when no release is available", () => {
    const submitted = [forecast("project-a", "2027-01", [row("d1", "DEV", "tech-java", 2)])];
    const result = matchPeople(submitted, windowMonths, adjacency);
    expect(result.pairs.every((pair) => pair.label === "HIRE")).toBe(true);
    expect(result.pairs.reduce((sum, pair) => sum + pair.quantity, 0)).toBe(2);
  });

  it("expands each unit of change into one person and groups identical pairings", () => {
    const submitted = [
      forecast("project-a", "2027-01", [row("d1", "DEV", "tech-java", 2)]),
    ];
    const result = matchPeople(submitted, windowMonths, adjacency);
    expect(result.pairs).toHaveLength(1);
    expect(result.pairs[0]?.quantity).toBe(2);
    expect(result.pairs[0]?.label).toBe("HIRE");
  });

  it("pairs every demanded person on a row before the next row", () => {
    const result = matchPeople(
      [
        forecast("project-a", "2027-01", [
          row("d1", "DEV", "tech-java", 2),
          row("s1", "DEV", "tech-java", -1),
        ]),
      ],
      windowMonths,
      adjacency,
    );
    const redeployQty = result.pairs
      .filter((pair) => pair.label === "REDEPLOY")
      .reduce((sum, pair) => sum + pair.quantity, 0);
    const hireQty = result.pairs
      .filter((pair) => pair.label === "HIRE")
      .reduce((sum, pair) => sum + pair.quantity, 0);
    expect(redeployQty).toBe(1);
    expect(hireQty).toBe(1);
  });

  it("takes the first unused release in sort order for tie-breaks", () => {
    const submitted = [
      forecast("project-b", "2027-01", [row("s-b", "DEV", "tech-java", -1)]),
      forecast("project-a", "2027-01", [row("s-a", "DEV", "tech-java", -1)]),
      forecast("project-a", "2027-01", [row("d1", "DEV", "tech-java", 1)]),
    ];
    const result = matchPeople(submitted, windowMonths, adjacency);
    expect(result.pairs[0]?.source?.projectId).toBe("project-a");
  });

  it("returns leftover releases", () => {
    const submitted = [
      forecast("project-a", "2027-01", [row("s1", "DEV", "tech-java", -2)]),
    ];
    const result = matchPeople(submitted, windowMonths, adjacency);
    expect(result.leftoverReleases).toEqual([
      expect.objectContaining({ technologyId: "tech-java", quantity: 2 }),
    ]);
  });

  it("returns the same result for the same input", () => {
    const submitted = [
      forecast("project-phoenix", "2027-01", [
        row("d1", "DEV", "tech-dotnet", 1),
        row("s1", "DEV", "tech-java", -1),
      ]),
    ];
    const first = matchPeople(submitted, windowMonths, adjacency);
    const second = matchPeople(submitted, windowMonths, adjacency);
    expect(first).toEqual(second);
  });

  it("filters inactive projects through activeSubmitted", () => {
    const submitted = [
      forecast("project-phoenix", "2027-01", [row("d1", "DEV", "tech-java", 1)]),
      forecast("project-inactive", "2027-01", [row("d2", "DEV", "tech-java", 1)]),
    ];
    const scoped = activeSubmitted(submitted, new Set(["project-phoenix"]));
    expect(scoped).toHaveLength(1);
    expect(scoped[0]?.projectId).toBe("project-phoenix");
  });
});

describe("matchSubmittedForecasts", () => {
  beforeEach(() => {
    listAdjacencyMock.mockResolvedValue(adjacency);
  });

  it("loads adjacency from the catalog boundary", async () => {
    const submitted = [
      forecast("project-phoenix", "2027-01", [
        row("d1", "DEV", "tech-dotnet", 1),
        row("s1", "DEV", "tech-java", -1),
      ]),
    ];
    const result = await matchSubmittedForecasts(submitted);
    expect(result.pairs[0]?.label).toBe("RESKILL");
  });
});

describe("matcherIsEmpty", () => {
  it("detects empty matcher output", () => {
    expect(matcherIsEmpty({ pairs: [], leftoverReleases: [] })).toBe(true);
    expect(
      matcherIsEmpty({
        pairs: [{ demand: { month: "2027-01", projectId: "p", role: "DEV", technologyId: "t", skills: "" }, label: "HIRE", quantity: 1 }],
        leftoverReleases: [],
      }),
    ).toBe(false);
  });
});