import { NextResponse } from "next/server";
import { getSession, SessionConfigError } from "@/lib/session";
import { problemResponse } from "@/lib/api/problem";

export async function GET() {
  try {
    const session = await getSession();
    if (!session.user) {
      return NextResponse.json({ user: null });
    }
    return NextResponse.json({
      user: {
        id: session.user.userId,
        email: session.user.email,
        role: session.user.role,
      },
    });
  } catch (err) {
    if (err instanceof SessionConfigError) {
      return problemResponse(503, "Service Unavailable", err.message);
    }
    throw err;
  }
}