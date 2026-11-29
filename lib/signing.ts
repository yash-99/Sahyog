/**
 * HMAC-SHA256 signed tokens for preview links, newsletter confirm/unsubscribe and file downloads.
 * Format: base64url(JSON payload).base64url(signature). Payload always includes `p` (purpose) and `exp` (ms).
 * SECURITY: human review required.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

function secret(): string {
  const s = process.env.SIGNING_SECRET;
  if (!s || s.length < 16) throw new Error("SIGNING_SECRET must be set (at least 16 characters)");
  return s;
}

const b64 = (buf: Buffer | string) => Buffer.from(buf).toString("base64url");
const sign = (data: string) => createHmac("sha256", secret()).update(data).digest();

export interface TokenPayload {
  p: string;
  exp: number | null;
  [key: string]: unknown;
}

export function createToken(
  purpose: string,
  data: Record<string, unknown>,
  ttlMs: number | null,
  now = Date.now(),
): string {
  const payload: TokenPayload = { ...data, p: purpose, exp: ttlMs === null ? null : now + ttlMs };
  const body = b64(JSON.stringify(payload));
  return `${body}.${b64(sign(body))}`;
}

export type VerifyResult<T> =
  { ok: true; data: T } | { ok: false; reason: "invalid" | "expired" | "purpose" };

export function verifyToken<T extends Record<string, unknown>>(
  token: string | null | undefined,
  purpose: string,
  now = Date.now(),
): VerifyResult<T & TokenPayload> {
  if (!token || typeof token !== "string") return { ok: false, reason: "invalid" };
  const [body, sig] = token.split(".");
  if (!body || !sig) return { ok: false, reason: "invalid" };
  const expected = sign(body);
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected))
    return { ok: false, reason: "invalid" };
  let payload: T & TokenPayload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (payload.p !== purpose) return { ok: false, reason: "purpose" };
  if (payload.exp !== null && (typeof payload.exp !== "number" || payload.exp < now))
    return { ok: false, reason: "expired" };
  return { ok: true, data: payload };
}

export const HOUR = 60 * 60 * 1000;
export const TTL = {
  preview: 24 * HOUR, // Prompt 3.1
  newsletterConfirm: 48 * HOUR, // Prompt 4.4
  fileDownload: 5 * 60 * 1000, // Prompt 4.2: short-lived
  formTimestamp: 2 * HOUR,
};
