import { describe, expect, it } from "vitest";
import { orgReportToCsv } from "./report-csv";

describe("report CSV", () => {
  it("escapes formula prefixes and quotes values with commas", () => {
    const csv = orgReportToCsv({
      view: "MONTHLY",
      filters: { month: "2027-01" },
      totals: { additions: 1, deletions: 0, net: 1 },
      signal: { REDEPLOY: 0, RESKILL: 0, HIRE: 0, UNCLASSIFIED: 1 },
      byRole: [{ role: "DEV", additions: 1, deletions: 0, net: 1 }],
      byTechnology: [
        {
          technologyId: "t1",
          technology: "Java",
          skills: "=cmd",
          additions: 1,
          deletions: 0,
          net: 1,
        },
      ],
      monthByMonth: [{ month: "2027-01", additions: 1, deletions: 0, net: 1 }],
      lines: [
        {
          month: "2027-01",
          projectId: "p1",
          projectName: 'A, "B"',
          role: "DEV",
          technologyId: "t1",
          technology: "Java",
          skills: "Spring",
          change: 1,
          probability: 80,
          reason: "NEW_PROJECT",
        },
      ],
    });
    expect(csv).toContain("'=cmd");
    expect(csv).toContain('"A, ""B"""');
    expect(csv).toContain("3-month total");
  });

  it("quotes a skills value that contains a newline and keeps numeric changes numeric", () => {
    const csv = orgReportToCsv({
      view: "MONTHLY",
      filters: { month: "2027-01" },
      totals: { additions: 1, deletions: -1, net: 0 },
      signal: { REDEPLOY: 0, RESKILL: 0, HIRE: 0, UNCLASSIFIED: 1 },
      byRole: [{ role: "DEV", additions: 1, deletions: -1, net: 0 }],
      byTechnology: [],
      monthByMonth: [{ month: "2027-01", additions: 1, deletions: -1, net: 0 }],
      lines: [
        {
          month: "2027-01",
          projectId: "p1",
          projectName: "Phoenix",
          role: "DEV",
          technologyId: "t1",
          technology: "Java",
          skills: "Spring\nBoot",
          change: -1,
          probability: 80,
          reason: "EXISTING_ACCOUNT",
        },
      ],
    });
    expect(csv).toContain('"Spring\nBoot"');
    expect(csv).toContain(",-1,");
  });

  it("writes every on-screen section, including the 3-month total", () => {
    const csv = orgReportToCsv({
      view: "CONSOLIDATED",
      filters: {},
      totals: { additions: 3, deletions: -1, net: 2 },
      signal: { REDEPLOY: 1, RESKILL: 0, HIRE: 1, UNCLASSIFIED: 1 },
      byRole: [{ role: "DEV", additions: 3, deletions: -1, net: 2 }],
      byTechnology: [
        { technologyId: "t1", technology: "Java", skills: "Spring", additions: 3, deletions: -1, net: 2 },
      ],
      monthByMonth: [
        { month: "2027-01", additions: 1, deletions: 0, net: 1 },
        { month: "2027-02", additions: 2, deletions: -1, net: 1 },
        { month: "2027-03", additions: 0, deletions: 0, net: 0 },
      ],
      lines: [],
    });
    expect(csv).toContain("Totals,3,-1,2");
    expect(csv).toContain("REDEPLOY,1");
    expect(csv).toContain("By role,Additions,Deletions,Net");
    expect(csv).toContain("By technology,Skills,Additions,Deletions,Net");
    expect(csv).toContain("Month by month,Additions,Deletions,Net");
    expect(csv).toContain("3-month total,3,-1,2");
  });

  it("keeps CSV available when the report has no submitted lines", () => {
    const csv = orgReportToCsv({
      view: "MONTHLY",
      filters: { month: "2027-01" },
      totals: { additions: 0, deletions: 0, net: 0 },
      signal: { REDEPLOY: 0, RESKILL: 0, HIRE: 0, UNCLASSIFIED: 0 },
      byRole: [
        { role: "TL", additions: 0, deletions: 0, net: 0 },
        { role: "DEV", additions: 0, deletions: 0, net: 0 },
        { role: "QA", additions: 0, deletions: 0, net: 0 },
        { role: "BA", additions: 0, deletions: 0, net: 0 },
        { role: "SM", additions: 0, deletions: 0, net: 0 },
      ],
      byTechnology: [],
      monthByMonth: [
        { month: "2027-01", additions: 0, deletions: 0, net: 0 },
        { month: "2027-02", additions: 0, deletions: 0, net: 0 },
        { month: "2027-03", additions: 0, deletions: 0, net: 0 },
      ],
      lines: [],
    });
    expect(csv).toContain("Totals,0,0,0");
    expect(csv).toContain("Month,Project,Role,Technology,Skills,Change,Probability,Reason");
  });

  it("writes submitted-line probability and reason", () => {
    const csv = orgReportToCsv({
      view: "MONTHLY",
      filters: { month: "2027-01" },
      totals: { additions: 2, deletions: 0, net: 2 },
      signal: { REDEPLOY: 0, RESKILL: 0, HIRE: 0, UNCLASSIFIED: 2 },
      byRole: [{ role: "DEV", additions: 2, deletions: 0, net: 2 }],
      byTechnology: [],
      monthByMonth: [{ month: "2027-01", additions: 2, deletions: 0, net: 2 }],
      lines: [
        {
          month: "2027-01",
          projectId: "p1",
          projectName: "Phoenix",
          role: "DEV",
          technologyId: "t1",
          technology: "Java",
          skills: "Spring",
          change: 2,
          probability: 70,
          reason: "NEW_PROJECT",
        },
      ],
    });
    expect(csv).toContain("2027-01,Phoenix,DEV,Java,Spring,2,70,NEW_PROJECT");
  });

  it("escapes text cells that begin with +, -, or @", () => {
    const csv = orgReportToCsv({
      view: "MONTHLY",
      filters: { month: "2027-01" },
      totals: { additions: 1, deletions: 0, net: 1 },
      signal: { REDEPLOY: 0, RESKILL: 0, HIRE: 0, UNCLASSIFIED: 1 },
      byRole: [{ role: "DEV", additions: 1, deletions: 0, net: 1 }],
      byTechnology: [
        { technologyId: "t1", technology: "+Java", skills: "@risk", additions: 1, deletions: 0, net: 1 },
      ],
      monthByMonth: [{ month: "2027-01", additions: 1, deletions: 0, net: 1 }],
      lines: [
        {
          month: "2027-01",
          projectId: "p1",
          projectName: "-Phoenix",
          role: "DEV",
          technologyId: "t1",
          technology: "Java",
          skills: "Spring",
          change: 1,
          probability: 80,
          reason: "NEW_PROJECT",
        },
      ],
    });
    expect(csv).toContain("'+Java");
    expect(csv).toContain("'@risk");
    expect(csv).toContain("'-Phoenix");
  });
});