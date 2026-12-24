import type { MonthEntry } from "./types";

export function monthStatusLabel(entry: MonthEntry): string {
  if (entry.status === "NOT_STARTED") return "Not started";
  if (entry.status === "DRAFT_ONLY") return "Draft only";
  if (entry.noChange) return "Submitted · no change";
  if (entry.submittedVersion != null) return `Submitted v${entry.submittedVersion}`;
  return "Submitted";
}
