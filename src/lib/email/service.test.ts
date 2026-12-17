import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const smtpMock = vi.hoisted(() => vi.fn());
const logMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/email/smtp", () => ({
  sendSmtpMail: (...args: unknown[]) => smtpMock(...args),
}));
vi.mock("@/lib/logger", () => ({
  log: (...args: unknown[]) => logMock(...args),
}));

import { sendDigestEmail, setEmailSender } from "@/lib/email/service";

describe("EmailPort", () => {
  const env = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    setEmailSender(null);
    process.env = { ...env };
  });

  afterEach(() => {
    process.env = env;
    setEmailSender(null);
  });

  it("uses injectable sender in tests", async () => {
    const custom = vi.fn().mockResolvedValue(undefined);
    setEmailSender(custom);
    await sendDigestEmail("user@example.com", ["Alpha"]);
    expect(custom).toHaveBeenCalledWith(
      "user@example.com",
      "Your pending tasks digest",
      "Pending tasks:\n- Alpha",
    );
    expect(smtpMock).not.toHaveBeenCalled();
  });

  it("sends via SMTP when env is configured", async () => {
    process.env.SMTP_HOST = "localhost";
    process.env.SMTP_PORT = "1025";
    process.env.SMTP_FROM = "reminders@test.local";
    smtpMock.mockResolvedValue(undefined);

    await sendDigestEmail("user@example.com", ["Beta"]);
    expect(smtpMock).toHaveBeenCalledWith(
      expect.objectContaining({
        host: "localhost",
        port: 1025,
        from: "reminders@test.local",
        to: "user@example.com",
      }),
    );
  });

  it("falls back to structured mock log when SMTP env is missing", async () => {
    delete process.env.SMTP_HOST;
    await sendDigestEmail("user@example.com", ["Gamma"]);
    expect(logMock).toHaveBeenCalledWith("info", "email_digest_mock", expect.any(Object));
  });
});