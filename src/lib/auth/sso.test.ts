import { beforeEach, describe, expect, it, vi } from "vitest";

const { db } = vi.hoisted(() => ({
  db: {
    user: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  },
}));

vi.mock("@/lib/db", () => ({ prisma: db }));

import { resolveUserForSso } from "@/lib/auth/sso";

describe("SSO user resolution", () => {
  beforeEach(() => vi.clearAllMocks());

  it("links same email to existing user", async () => {
    db.user.findFirst.mockResolvedValue(null);
    db.user.findUnique.mockResolvedValue({
      id: "u1",
      email: "ada@example.com",
      role: "employee",
    });
    db.user.update.mockResolvedValue({
      id: "u1",
      email: "ada@example.com",
      role: "employee",
    });
    const user = await resolveUserForSso("sub-1", "Ada@Example.com");
    expect(user.id).toBe("u1");
    expect(db.user.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { ssoSubject: "sub-1" } }),
    );
  });
});