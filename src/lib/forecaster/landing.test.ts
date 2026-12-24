import { describe, expect, it } from "vitest";
import { chooseLandingPath, forecastWindow, homePathFor, linksFor, pageAllowed, safeInternalPath } from "./landing";
import { containsPersonalData } from "./personal-data";

describe("forecaster landing", () => {
  it("sends each persona to its home", () => {
    expect(homePathFor("PROJECT_MANAGER")).toBe("/projects");
    expect(homePathFor("MANAGEMENT")).toBe("/report");
    expect(homePathFor("SYSTEM_ADMIN")).toBe("/users");
    expect(homePathFor("NONE")).toBe("/tasks");
  });

  it("lists only the forecaster links that persona can open", () => {
    expect(linksFor("PROJECT_MANAGER").map((link) => link.href)).toEqual(["/projects"]);
    expect(linksFor("MANAGEMENT").map((link) => link.href)).toEqual(["/projects", "/tracker", "/report", "/advisor"]);
    expect(linksFor("SYSTEM_ADMIN").map((link) => link.href)).toEqual([
      "/projects",
      "/tracker",
      "/report",
      "/advisor",
      "/users",
      "/audit",
    ]);
    expect(linksFor("NONE")).toEqual([]);
    expect(linksFor("MANAGEMENT").find((link) => link.id === "tracker")?.count).toBeUndefined();
    expect(linksFor("MANAGEMENT", 2).find((link) => link.id === "tracker")?.count).toBe(2);
  });

  it("allows pages by persona", () => {
    expect(pageAllowed("NONE", "projects")).toBe(false);
    expect(pageAllowed("PROJECT_MANAGER", "projects")).toBe(true);
    expect(pageAllowed("PROJECT_MANAGER", "report")).toBe(false);
    expect(pageAllowed("MANAGEMENT", "users")).toBe(false);
    expect(pageAllowed("MANAGEMENT", "audit")).toBe(false);
    expect(pageAllowed("SYSTEM_ADMIN", "audit")).toBe(true);
  });

  it("uses the next three calendar months in Asia/Kolkata", () => {
    expect(forecastWindow(new Date("2026-12-23T12:00:00Z"))).toEqual(["2027-01", "2027-02", "2027-03"]);
    expect(forecastWindow(new Date("2026-12-31T20:00:00Z"))).toEqual(["2027-02", "2027-03", "2027-04"]);
  });

  it("accepts a same-origin return path and rejects unsafe paths", () => {
    expect(safeInternalPath("/projects/phoenix")).toBe("/projects/phoenix");
    expect(safeInternalPath("https://evil.example/projects")).toBeNull();
    expect(safeInternalPath("//evil.example")).toBeNull();
    expect(safeInternalPath("/\\evil.example")).toBeNull();
    expect(safeInternalPath("/%2F%2Fevil.example")).toBeNull();
    expect(safeInternalPath("/%")).toBeNull();
    expect(safeInternalPath("/projects%0a")).toBeNull();
  });

  it("uses an allowed return path and otherwise the persona home", () => {
    expect(chooseLandingPath("PROJECT_MANAGER", "/projects/phoenix")).toBe("/projects/phoenix");
    expect(chooseLandingPath("PROJECT_MANAGER", "/users")).toBe("/projects");
    expect(chooseLandingPath("MANAGEMENT", "https://evil.example")).toBe("/report");
    expect(chooseLandingPath("NONE", "/tasks")).toBe("/tasks");
    expect(chooseLandingPath("SYSTEM_ADMIN", null)).toBe("/users");
  });

  it("detects personal data in audit values", () => {
    expect(containsPersonalData({ note: "contact me at a@example.com" })).toBe(true);
    expect(containsPersonalData("9876543210")).toBe(true);
    expect(containsPersonalData({ at: "2026-12-23T10:00:00.000Z", persona: "MANAGEMENT" })).toBe(false);
    expect(containsPersonalData(null)).toBe(false);
  });
});
