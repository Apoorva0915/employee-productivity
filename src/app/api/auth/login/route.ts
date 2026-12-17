import { NextRequest, NextResponse } from "next/server";
import { verifyUser } from "@/lib/auth/service";
import { getSession, SessionConfigError } from "@/lib/session";
import { problemResponse } from "@/lib/api/problem";
import { log } from "@/lib/logger";
import { z } from "zod";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return problemResponse(422, "Validation Failed", "Invalid request body");
  }

  let session;
  try {
    session = await getSession();
  } catch (err) {
    if (err instanceof SessionConfigError) {
      return problemResponse(503, "Service Unavailable", err.message);
    }
    throw err;
  }

  const result = await verifyUser(parsed.data.email, parsed.data.password);
  if (!result.ok) {
    if (result.error === "LOCKED") {
      return problemResponse(429, "Too Many Requests", "Account is temporarily locked");
    }
    return problemResponse(401, "Unauthorized", "Invalid email or password");
  }

  session.user = {
    userId: result.user.id,
    email: result.user.email,
    role: result.user.role,
  };
  await session.save();
  log("info", "user_signed_in", { userId: result.user.id });
  return NextResponse.json({ user: { id: result.user.id, email: result.user.email } });
}