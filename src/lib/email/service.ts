import { log } from "@/lib/logger";
import { sendSmtpMail } from "@/lib/email/smtp";

export type EmailSender = (to: string, subject: string, text: string) => Promise<void>;

let customSender: EmailSender | null = null;

export function setEmailSender(sender: EmailSender | null) {
  customSender = sender;
}

function smtpConfigFromEnv() {
  const host = process.env.SMTP_HOST?.trim();
  const portRaw = process.env.SMTP_PORT?.trim();
  const from = process.env.SMTP_FROM?.trim();
  if (!host || !portRaw || !from) return null;
  const port = Number(portRaw);
  if (!Number.isFinite(port)) return null;
  return {
    host,
    port,
    from,
    user: process.env.SMTP_USER?.trim() || undefined,
    pass: process.env.SMTP_PASS?.trim() || undefined,
  };
}

async function deliverEmail(to: string, subject: string, text: string) {
  if (customSender) {
    await customSender(to, subject, text);
    return;
  }

  const smtp = smtpConfigFromEnv();
  if (smtp) {
    await sendSmtpMail({
      ...smtp,
      to,
      subject,
      text,
    });
    return;
  }

  log("info", "email_digest_mock", { to, subject, titleCount: text.split("\n").length - 1 });
}

export async function sendDigestEmail(to: string, pendingTitles: string[]) {
  const subject = "Your pending tasks digest";
  const text = `Pending tasks:\n${pendingTitles.map((t) => `- ${t}`).join("\n")}`;
  await deliverEmail(to, subject, text);
}