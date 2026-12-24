import { NextRequest, NextResponse } from "next/server";
import { registerUser } from "@/lib/auth/service";
import { getSession, SessionConfigError } from "@/lib/session";
import { problemResponse } from "@/lib/api/problem";
import { log } from "@/lib/logger";
import { resolveLanding } from "@/lib/forecaster/http";
import { z } from "zod";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  next: z.string().optional(),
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

  const result = await registerUser(parsed.data.email, parsed.data.password);
  if (!result.ok) {
    if (result.error === "PASSWORD_TOO_SHORT") {
      return problemResponse(422, "Validation Failed", "Password must be at least 8 characters");
    }
    return problemResponse(422, "Registration Failed", "Could not create account");
  }

  const requested = parsed.data.next ?? session.next;
  session.user = {
    userId: result.user.id,
    email: result.user.email,
    role: result.user.role,
  };
  delete session.next;
  await session.save();
  log("info", "user_registered", { userId: result.user.id });
  const landingPath = await resolveLanding(result.user.id, requested);
  return NextResponse.json({ user: { id: result.user.id, email: result.user.email }, landingPath });
}