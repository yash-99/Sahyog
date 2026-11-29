import "server-only";
import { db } from "@/lib/db";
import { createToken, TTL, verifyToken } from "@/lib/signing";
import { escapeHtml, sendMail } from "@/lib/email";
import { siteConfig } from "@/lib/site-config";

/**
 * Newsletter with double opt-in (FR-086, Prompt 4.4).
 * PENDING -> (confirm link, 48 h) -> CONFIRMED (consent timestamp recorded) -> (unsubscribe link) -> UNSUBSCRIBED.
 * Marketing email only ever goes to CONFIRMED subscribers.
 */
export const confirmToken = (email: string) =>
  createToken("newsletter-confirm", { email }, TTL.newsletterConfirm);
export const unsubscribeToken = (email: string) => createToken("newsletter-unsubscribe", { email }, null);
export const confirmUrl = (email: string) =>
  `${siteConfig.url}/api/newsletter/confirm?token=${encodeURIComponent(confirmToken(email))}`;
export const unsubscribeUrl = (email: string) =>
  `${siteConfig.url}/api/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken(email))}`;

function footer(email: string) {
  const url = unsubscribeUrl(email);
  return {
    text: `\n\n—\nYou are receiving this because this address was entered on the Sahyog Vikas Foundation website.\nUnsubscribe: ${url}`,
    html: `<hr><p style="font-size:12px;color:#555">You are receiving this because this address was entered on the Sahyog Vikas Foundation website. <a href="${escapeHtml(url)}">Unsubscribe</a></p>`,
    headers: { "List-Unsubscribe": `<${url}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}

/** Creates or refreshes a PENDING subscription and sends the confirmation email. Same response for every case. */
export async function subscribe(email: string, consentText: string): Promise<"sent" | "already_confirmed"> {
  const existing = await db.subscriber.findUnique({ where: { email } });
  if (existing?.status === "CONFIRMED") return "already_confirmed";
  await db.subscriber.upsert({
    where: { email },
    update: { status: "PENDING", consentText, unsubscribedAt: null },
    create: { email, status: "PENDING", consentText },
  });
  const f = footer(email);
  const link = confirmUrl(email);
  await sendMail({
    to: email,
    subject: "Please confirm your subscription",
    text: `Please confirm that you want to receive email updates from Sahyog Vikas Foundation:\n${link}\n\nThis link expires in 48 hours. If you did not ask for this, ignore this email.${f.text}`,
    html: `<p>Please confirm that you want to receive email updates from Sahyog Vikas Foundation.</p><p><a href="${escapeHtml(link)}">Confirm my subscription</a></p><p>This link expires in 48 hours. If you did not ask for this, ignore this email.</p>${f.html}`,
    headers: f.headers,
  });
  return "sent";
}

export type ConfirmResult = "confirmed" | "already" | "expired" | "invalid";

export async function confirmSubscription(token: string | null, now = new Date()): Promise<ConfirmResult> {
  const res = verifyToken<{ email: string }>(token, "newsletter-confirm", now.getTime());
  if (!res.ok) return res.reason === "expired" ? "expired" : "invalid";
  const sub = await db.subscriber.findUnique({ where: { email: res.data.email } });
  if (!sub) return "invalid";
  if (sub.status === "CONFIRMED") return "already";
  if (sub.status === "UNSUBSCRIBED") return "invalid";
  await db.subscriber.update({
    where: { id: sub.id },
    data: { status: "CONFIRMED", confirmedAt: now, consentAt: now },
  });
  return "confirmed";
}

export async function unsubscribe(token: string | null, now = new Date()): Promise<boolean> {
  const res = verifyToken<{ email: string }>(token, "newsletter-unsubscribe", now.getTime());
  if (!res.ok) return false;
  const result = await db.subscriber.updateMany({
    where: { email: res.data.email },
    data: { status: "UNSUBSCRIBED", unsubscribedAt: now },
  });
  return result.count > 0;
}

/** The only list marketing email may be sent to (Prompt 4.4): CONFIRMED subscribers. */
export async function getMarketingRecipients(): Promise<string[]> {
  const rows = await db.subscriber.findMany({ where: { status: "CONFIRMED" }, select: { email: true } });
  return rows.map((r) => r.email);
}

/** Sends a newsletter to confirmed subscribers only, each with a personal unsubscribe link. */
export async function sendNewsletter(subject: string, text: string, html: string) {
  const recipients = await getMarketingRecipients();
  let sent = 0;
  for (const email of recipients) {
    const f = footer(email);
    if (await sendMail({ to: email, subject, text: text + f.text, html: html + f.html, headers: f.headers }))
      sent++;
  }
  return { recipients: recipients.length, sent };
}
