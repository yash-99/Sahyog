/**
 * Spam protection for public forms (FR-088, Prompt 4.1):
 *  1. Honeypot: a hidden "website" field that people never see or fill in; bots usually do.
 *  2. Minimum time: a signed timestamp issued with the form; submissions faster than 3 seconds are rejected.
 *  3. Rate limiting per IP (lib/rate-limit.ts), applied in the server action.
 *
 * TODO(FR-088): CAPTCHA integration point. A privacy-friendly CAPTCHA (for example Cloudflare Turnstile or hCaptcha)
 * can be added here if spam gets past these checks. It is not enabled by default because it loads a third-party
 * script (needs cookie consent and adds friction on low-bandwidth connections), and the checks above stop most
 * automated spam for a site of this size.
 */
import { createToken, TTL, verifyToken } from "@/lib/signing";
import { HONEYPOT_FIELD, MIN_SUBMIT_MS, TOKEN_FIELD } from "@/forms/constants";

export { HONEYPOT_FIELD, MIN_SUBMIT_MS, TOKEN_FIELD };

export function issueFormToken(form: string, now = Date.now()): string {
  return createToken("form", { f: form, t: now }, TTL.formTimestamp, now);
}

export type SpamCheck = { ok: true } | { ok: false; reason: "honeypot" | "too_fast" | "token" };

export function checkSpam(formData: FormData, form: string, now = Date.now()): SpamCheck {
  const honeypot = formData.get(HONEYPOT_FIELD);
  if (typeof honeypot === "string" && honeypot.trim() !== "") return { ok: false, reason: "honeypot" };
  const token = verifyToken<{ f: string; t: number }>(String(formData.get(TOKEN_FIELD) ?? ""), "form", now);
  if (!token.ok || token.data.f !== form) return { ok: false, reason: "token" };
  if (now - token.data.t < MIN_SUBMIT_MS) return { ok: false, reason: "too_fast" };
  return { ok: true };
}
