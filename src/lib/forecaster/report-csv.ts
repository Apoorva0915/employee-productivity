import type { OrgReport } from "./types";

function escapeCsvCell(value: string | number, forceText = false): string {
  if (typeof value === "number") return String(value);
  let text = value;
  if (/^[=+\-@]/.test(text)) {
    text = `'${text}`;
  }
  if (forceText || /[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function row(cells: Array<string | number>): string {
  return cells.map((cell) => (typeof cell === "number" ? escapeCsvCell(cell) : escapeCsvCell(cell))).join(",");
}

export function orgReportToCsv(report: OrgReport): string {
  const lines: string[] = [];
  lines.push(row(["Section", "Additions", "Deletions", "Net"]));
  lines.push(row(["Totals", report.totals.additions, report.totals.deletions, report.totals.net]));
  lines.push("");
  lines.push(row(["Signal", "Count"]));
  lines.push(row(["REDEPLOY", report.signal.REDEPLOY]));
  lines.push(row(["RESKILL", report.signal.RESKILL]));
  lines.push(row(["HIRE", report.signal.HIRE]));
  lines.push(row(["UNCLASSIFIED", report.signal.UNCLASSIFIED]));
  lines.push("");
  lines.push(row(["By role", "Additions", "Deletions", "Net"]));
  for (const roleTotal of report.byRole) {
    lines.push(
      row([roleTotal.role, roleTotal.additions, roleTotal.deletions, roleTotal.net]),
    );
  }
  lines.push("");
  lines.push(row(["By technology", "Skills", "Additions", "Deletions", "Net"]));
  for (const tech of report.byTechnology) {
    lines.push(
      row([tech.technology, tech.skills, tech.additions, tech.deletions, tech.net]),
    );
  }
  lines.push("");
  lines.push(row(["Month by month", "Additions", "Deletions", "Net"]));
  let sumAdd = 0;
  let sumDel = 0;
  let sumNet = 0;
  for (const month of report.monthByMonth) {
    lines.push(row([month.month, month.additions, month.deletions, month.net]));
    sumAdd += month.additions;
    sumDel += month.deletions;
    sumNet += month.net;
  }
  lines.push(row(["3-month total", sumAdd, sumDel, sumNet]));
  lines.push("");
  lines.push(
    row([
      "Month",
      "Project",
      "Role",
      "Technology",
      "Skills",
      "Change",
      "Probability",
      "Reason",
    ]),
  );
  for (const line of report.lines) {
    lines.push(
      row([
        line.month,
        line.projectName ?? line.projectId,
        line.role,
        line.technology ?? line.technologyId,
        line.skills ?? "",
        line.change,
        line.probability ?? "",
        line.reason ?? "",
      ]),
    );
  }
  return `${lines.join("\n")}\n`;
}