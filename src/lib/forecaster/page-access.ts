import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { authorizePage, authorizeProject, getAccessContext } from "./access";
import { registerContributions } from "./register-contributions";
import type { AccessContext, ForecasterPage } from "./types";

export type PageGate =
  | { kind: "ok"; context: AccessContext }
  | { kind: "unavailable" };

function loginRedirect(path: string): never {
  redirect(`/login?next=${encodeURIComponent(path)}`);
}

export async function gateForecasterPage(
  page: ForecasterPage,
  path: string,
  project?: { projectId: string; action: "view" | "edit" },
): Promise<PageGate> {
  registerContributions();
  let userId: string | undefined;
  try {
    const session = await getSession();
    userId = session.user?.userId;
  } catch {
    return { kind: "unavailable" };
  }
  if (!userId) loginRedirect(path);
  try {
    const decision = await authorizePage(userId, page);
    if (!decision.ok) {
      if (decision.status === 401) loginRedirect(path);
      redirect(`/denied?page=${encodeURIComponent(page)}`);
    }
    if (project) {
      const projectDecision = await authorizeProject(userId, project.projectId, project.action);
      if (!projectDecision.ok) {
        if (projectDecision.status === 401) loginRedirect(path);
        redirect(`/denied?page=${encodeURIComponent(page)}&project=${encodeURIComponent(project.projectId)}`);
      }
    }
    return { kind: "ok", context: decision.context };
  } catch (err) {
    if (isRedirect(err)) throw err;
    return { kind: "unavailable" };
  }
}

export async function gateSignedIn(path: string): Promise<PageGate> {
  registerContributions();
  let userId: string | undefined;
  try {
    const session = await getSession();
    userId = session.user?.userId;
  } catch {
    return { kind: "unavailable" };
  }
  if (!userId) loginRedirect(path);
  try {
    const decision = await getAccessContext(userId);
    if (!decision.ok) loginRedirect(path);
    return { kind: "ok", context: decision.context };
  } catch (err) {
    if (isRedirect(err)) throw err;
    return { kind: "unavailable" };
  }
}

function isRedirect(err: unknown): boolean {
  return Boolean(
    err &&
      typeof err === "object" &&
      "digest" in err &&
      typeof (err as { digest?: unknown }).digest === "string" &&
      String((err as { digest: string }).digest).startsWith("NEXT_REDIRECT"),
  );
}
