import { NextResponse } from "next/server";
import { getSession, SessionConfigError, SessionUser } from "@/lib/session";
import { problemResponse } from "@/lib/api/problem";

export async function requireSession(): Promise<
  { user: SessionUser } | { response: NextResponse }
> {
  try {
    const session = await getSession();
    if (!session.user) {
      return {
        response: problemResponse(401, "Unauthorized", "Authentication required"),
      };
    }
    return { user: session.user };
  } catch (err) {
    if (err instanceof SessionConfigError) {
      return {
        response: problemResponse(
          503,
          "Service Unavailable",
          "Session configuration is incomplete",
        ),
      };
    }
    throw err;
  }
}

export async function withSessionConfig<T>(
  handler: () => Promise<T>,
): Promise<T | NextResponse> {
  try {
    return await handler();
  } catch (err) {
    if (err instanceof SessionConfigError) {
      return problemResponse(
        503,
        "Service Unavailable",
        "Session configuration is incomplete",
      );
    }
    throw err;
  }
}