import type { Prisma } from "@prisma/client";

export type Persona = "PROJECT_MANAGER" | "MANAGEMENT" | "SYSTEM_ADMIN" | "NONE";

export type ForecasterPage =
  | "projects"
  | "forecast"
  | "tracker"
  | "report"
  | "advisor"
  | "users"
  | "audit";

export type ExistingRole = "employee" | "manager" | "pilot_admin";

export type AccessLink = { id: string; label: string; href: string; count?: number | null };

export type AccessContext = {
  user: { id: string; email: string; displayName: string; role: ExistingRole };
  persona: Persona;
  homePath: string;
  links: AccessLink[];
  forecastWindow: { timeZone: "Asia/Kolkata"; months: [string, string, string] };
};

export type AccessDecision =
  | { ok: true; context: AccessContext }
  | { ok: false; status: 401 | 403; detail: string };

export type AuditAction =
  | "ROW_ADD"
  | "ROW_EDIT"
  | "ROW_REMOVE"
  | "NOTE_SAVE"
  | "SUBMIT"
  | "REVISE"
  | "PERSONA_CHANGE"
  | "OWNERSHIP_REASSIGN";

export type PrismaTransaction = Prisma.TransactionClient;

export type AiLogEntry = {
  id: string;
  at: string;
  userId: string;
  model: string;
  prompt: string;
  toolCalls?: unknown;
  output?: string | null;
  editedDraft?: { summary: string; recommendations: string[]; trainingOutline: string[] } | null;
  decision: "PENDING_REVIEW" | "ACCEPTED" | "ACCEPTED_WITH_EDITS" | "REJECTED" | "UNAVAILABLE";
};

export type ProjectActivity = "active" | "inactive" | "unknown";

export type BaselineRoleKey = "TL" | "DEV" | "QA" | "BA" | "SM";

export type RoleCounts = Record<BaselineRoleKey, number>;

export type MonthDisplayStatus = "SUBMITTED" | "DRAFT_ONLY" | "NOT_STARTED";

export type MonthStatusView = {
  projectId: string;
  month: string;
  status: MonthDisplayStatus;
  submittedVersion: number | null;
  hasDraft: boolean;
  noChange: boolean;
  netChange?: number;
};

export type MonthEntry = {
  month: string;
  status: MonthDisplayStatus;
  submittedVersion?: number | null;
  hasDraft?: boolean;
  noChange?: boolean;
  netChange?: number;
};

export type ProjectOwner = { userId: string; displayName: string };

export type ProjectSummary = {
  id: string;
  name: string;
  account: string;
  owner: ProjectOwner;
  baselineByRole: RoleCounts;
  technologies: string[];
  months: MonthEntry[];
  updatedAt: string;
  canEditForecasts?: boolean;
};

export type BaselineGroupView = {
  technologyId: string;
  technology: string;
  skills: string[];
  headcount: RoleCounts;
};

export type ProjectBaseline = ProjectSummary & {
  baseline: BaselineGroupView[];
  earlierMonths?: MonthEntry[];
};

export type TechnologyView = {
  id: string;
  name: string;
  skillSuggestions: string[];
  usedOnProject?: boolean;
};

export class CatalogUnavailableError extends Error {
  readonly status = 503 as const;
  constructor(detail = "Project catalog is unavailable") {
    super(detail);
    this.name = "CatalogUnavailableError";
  }
}

export class AccessUnavailableError extends Error {
  readonly status = 503 as const;
  constructor(detail = "Access is unavailable") {
    super(detail);
    this.name = "AccessUnavailableError";
  }
}

export class AccessConflictError extends Error {
  readonly status = 409 as const;
  constructor(detail: string) {
    super(detail);
    this.name = "AccessConflictError";
  }
}

export class AccessInputError extends Error {
  readonly status = 400 as const;
  constructor(detail: string) {
    super(detail);
    this.name = "AccessInputError";
  }
}

export class AccessNotFoundError extends Error {
  readonly status = 404 as const;
  constructor(detail: string) {
    super(detail);
    this.name = "AccessNotFoundError";
  }
}

export class ForecastUnavailableError extends Error {
  readonly status = 503 as const;
  constructor(detail = "Forecast is unavailable") {
    super(detail);
    this.name = "ForecastUnavailableError";
  }
}

export type ForecastReasonKey = "NEW_PROJECT" | "EXISTING_ACCOUNT";

export type ForecastRowInput = {
  role: BaselineRoleKey;
  technologyId: string;
  skills?: string;
  change: number;
  probability: number;
  reason: ForecastReasonKey;
};

export type ForecastRowView = ForecastRowInput & { id: string; skills: string };

export type RoleTotal = {
  role: BaselineRoleKey;
  current: number;
  change: number;
  after: number;
};

export type ForecastMonth = {
  projectId: string;
  month: string;
  status: MonthDisplayStatus;
  editable: boolean;
  revision: number;
  version: number;
  versionStatus: "DRAFT" | "FINAL";
  note: string;
  rows: ForecastRowView[];
  roleTotals: RoleTotal[];
  submittedBy?: { userId: string; displayName: string };
  submittedAt?: string;
};

export type SubmittedForecast = {
  projectId: string;
  month: string;
  version: number;
  status: "FINAL";
  note: string;
  rows: ForecastRowView[];
};

export type MatcherLabel = "REDEPLOY" | "RESKILL" | "HIRE" | "UNCLASSIFIED";

export type MatcherDemand = {
  month: string;
  projectId: string;
  role: BaselineRoleKey;
  technologyId: string;
  skills: string;
  rowId?: string;
};

export type MatcherPair = {
  demand: MatcherDemand;
  label: MatcherLabel;
  quantity: number;
  source?: MatcherDemand;
  effortDays?: number;
  difficulty?: "Low" | "Medium" | "High";
};

export type AdvisorDraft = {
  summary: string;
  recommendations: string[];
  trainingOutline: string[];
};

export type AdvisorRunView = {
  id: string;
  at: string;
  model: string;
  label: string;
  status: AiLogEntry["decision"];
  draft: AdvisorDraft | null;
  edited: boolean;
};

export type AdvisorDecisionKind = "ACCEPTED" | "ACCEPTED_WITH_EDITS" | "REJECTED";

export type MatcherResult = {
  pairs: MatcherPair[];
  leftoverReleases: Array<MatcherDemand & { quantity: number }>;
};

export type ReportView = "MONTHLY" | "CONSOLIDATED";

export type ReportFilters = {
  month?: string;
  role?: BaselineRoleKey;
  technologyId?: string;
  projectId?: string;
};

export type ChangeTotals = {
  additions: number;
  deletions: number;
  net: number;
};

export type HireSignal = Record<MatcherLabel, number>;

export type ReportRoleTotal = {
  role: BaselineRoleKey;
  additions: number;
  deletions: number;
  net: number;
};

export type TechnologyTotal = {
  technologyId: string;
  technology: string;
  skills: string;
  additions: number;
  deletions: number;
  net: number;
};

export type MonthTotal = {
  month: string;
  additions: number;
  deletions: number;
  net: number;
};

export type ReportLine = {
  month: string;
  projectId: string;
  projectName?: string;
  role: BaselineRoleKey;
  technologyId: string;
  technology?: string;
  skills?: string;
  change: number;
  probability?: number;
  reason?: ForecastReasonKey;
};

export type OrgReport = {
  view: ReportView;
  filters: ReportFilters;
  totals: ChangeTotals;
  signal: HireSignal;
  byRole: ReportRoleTotal[];
  byTechnology: TechnologyTotal[];
  monthByMonth: MonthTotal[];
  lines: ReportLine[];
};

export type TrackerProjectMonth = {
  month: string;
  status: MonthDisplayStatus;
  submittedVersion: number | null;
  noChange: boolean;
};

export type TrackerProject = {
  projectId: string;
  name: string;
  months: TrackerProjectMonth[];
};

export type TrackerMonthSummary = {
  month: string;
  notSubmitted: number;
  total: number;
};

export type Tracker = {
  months: TrackerMonthSummary[];
  projects: TrackerProject[];
};

export class ReportUnavailableError extends Error {
  readonly status = 503 as const;
  constructor(detail = "Reporting is unavailable") {
    super(detail);
    this.name = "ReportUnavailableError";
  }
}

export class AdvisorUnavailableError extends Error {
  readonly status = 503 as const;
  constructor(detail = "Advisor is unavailable") {
    super(detail);
    this.name = "AdvisorUnavailableError";
  }
}

export class AdvisorRateLimitError extends Error {
  readonly status = 429 as const;
  constructor(detail = "Advisor rate limit exceeded") {
    super(detail);
    this.name = "AdvisorRateLimitError";
  }
}

export class AdvisorConflictError extends Error {
  readonly status = 409 as const;
  constructor(detail: string) {
    super(detail);
    this.name = "AdvisorConflictError";
  }
}

export class AdvisorInputError extends Error {
  readonly status = 400 as const;
  constructor(detail: string) {
    super(detail);
    this.name = "AdvisorInputError";
  }
}
