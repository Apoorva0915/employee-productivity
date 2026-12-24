import { requireSession } from "@/lib/api/auth";
import { problemResponse } from "@/lib/api/problem";
import { authorizePage, getAccessContext, landingPath } from "./access";
import { registerContributions } from "./register-contributions";
import {
  AccessConflictError,
  AccessInputError,
  AccessNotFoundError,
  AccessUnavailableError,
  AdvisorConflictError,
  AdvisorInputError,
  AdvisorRateLimitError,
  AdvisorUnavailableError,
  CatalogUnavailableError,
  ForecastUnavailableError,
  ReportUnavailableError,
  type AccessContext,
  type ForecasterPage,
} from "./types";

export async function requireForecasterAccess(page?: ForecasterPage): Promise<
  { ok: true; context: AccessContext } | { ok: false; response: Response }
> {
  registerContributions();
  const session = await requireSession();
  if ("response" in session) {
    return { ok: false, response: session.response };
  }
  try {
    const decision = page
      ? await authorizePage(session.user.userId, page)
      : await getAccessContext(session.user.userId);
    if (!decision.ok) {
      return {
        ok: false,
        response: problemResponse(
          decision.status,
          decision.status === 401 ? "Unauthorized" : "Forbidden",
          decision.detail,
        ),
      };
    }
    return { ok: true, context: decision.context };
  } catch (err) {
    return { ok: false, response: forecasterError(err) };
  }
}

export function forecasterError(err: unknown): Response {
  if (err instanceof AdvisorRateLimitError) {
    return problemResponse(429, "Too Many Requests", err.message);
  }
  if (err instanceof AdvisorConflictError) {
    return problemResponse(409, "Conflict", err.message);
  }
  if (err instanceof AdvisorInputError) {
    return problemResponse(400, "Bad Request", err.message);
  }
  if (err instanceof AdvisorUnavailableError) {
    return problemResponse(503, "Service Unavailable", err.message);
  }
  if (err instanceof ReportUnavailableError) {
    return problemResponse(503, "Service Unavailable", err.message);
  }
  if (err instanceof ForecastUnavailableError) {
    return problemResponse(503, "Service Unavailable", err.message);
  }
  if (err instanceof CatalogUnavailableError) {
    return problemResponse(503, "Service Unavailable", err.message);
  }
  if (err instanceof AccessUnavailableError) {
    return problemResponse(503, "Service Unavailable", err.message);
  }
  if (err instanceof AccessConflictError) {
    return problemResponse(409, "Conflict", err.message);
  }
  if (err instanceof AccessInputError) {
    return problemResponse(400, "Bad Request", err.message);
  }
  if (err instanceof AccessNotFoundError) {
    return problemResponse(404, "Not Found", err.message);
  }
  return problemResponse(503, "Service Unavailable", "Access is unavailable");
}

export async function resolveLanding(userId: string, requested?: string | null): Promise<string> {
  try {
    return await landingPath(userId, requested);
  } catch {
    return "/tasks";
  }
}
