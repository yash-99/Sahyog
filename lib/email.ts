import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

/**
 * Email over SMTP (FR-087, FR-086). Locally this is Mailpit (http://localhost:8025): nothing leaves the machine.
 * In Phase 2 hosting, point SMTP_* at SES/SendGrid/Zoho SMTP. Never log message bodies (they contain personal data).
 */
let transporter: Transporter | null = null;
function transport(): Transporter {
  transporter ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "localhost",
    port: Number(process.env.SMTP_PORT ?? 1025),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD ?? "" }
      : undefined,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  return transporter;
}

export interface MailMessage {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  headers?: Record<string, string>;
  replyTo?: string;
}

export async function sendMail(msg: MailMessage): Promise<boolean> {
  try {
    await transport().sendMail({
      from: process.env.EMAIL_FROM ?? "Sahyog Vikas Foundation <no-reply@example.org>",
      ...msg,
    });
    return true;
  } catch (err) {
    // Log only the error type, never recipients or content.
    console.error("Email send failed:", err instanceof Error ? err.name : "unknown error");
    return false;
  }
}

export function escapeHtml(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
}
