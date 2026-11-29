import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

/** Best-effort client IP (local dev has no proxy; production should set a trusted x-forwarded-for). */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  return ipFromHeaders(h);
}

export function ipFromHeaders(h: Headers): string {
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return h.get("x-real-ip") ?? "local";
}

/** One-way hash of an IP so submissions can be rate limited/audited without storing raw IPs (BRD 10.6). */
export function hashIp(ip: string): string {
  return createHash("sha256")
    .update(`${ip}:${process.env.SIGNING_SECRET ?? ""}`)
    .digest("hex")
    .slice(0, 32);
}

/**
 * CSRF defence for Route Handlers (Server Actions already compare Origin with Host).
 * Rejects state-changing requests whose Origin (or Referer) is not this site.
 */
export function isSameOrigin(req: Request): boolean {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const origin = req.headers.get("origin") ?? req.headers.get("referer");
  if (!host || !origin) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
