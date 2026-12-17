import { timingSafeEqual } from "node:crypto";

export type JobTokenVerdict = { ok: true } | { ok: false; reason: "unset_env" | "missing" | "mismatch" };

/** Prefer length-safe timing-safe compare (NFR4.4). */
export function tokensEqual(presented: string, expected: string): boolean {
  const a = Buffer.from(presented);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    timingSafeEqual(a, a);
    return false;
  }
  return timingSafeEqual(a, b);
}

/**
 * Compare X-Job-Token to env DIGEST_JOB_TOKEN.
 * Fail closed when env is unset/empty (NFR1.7 / NFR4.3).
 */
export function verifyJobToken(
  presented: string | null,
  envToken: string | undefined = process.env.DIGEST_JOB_TOKEN,
): JobTokenVerdict {
  if (!envToken) {
    return { ok: false, reason: "unset_env" };
  }
  if (presented == null || presented === "") {
    return { ok: false, reason: "missing" };
  }
  if (!tokensEqual(presented, envToken)) {
    return { ok: false, reason: "mismatch" };
  }
  return { ok: true };
}
