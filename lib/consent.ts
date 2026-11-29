/**
 * Cookie consent (FR-093). The choice is stored in a first-party cookie for 12 months.
 * Categories: necessary (always on), analytics, embeds (third-party video and maps).
 */
export const CONSENT_COOKIE = "sv_consent";
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 365; // 12 months
export const CONSENT_VERSION = 1;

export type ConsentCategory = "analytics" | "embeds";
export interface ConsentState {
  v: number;
  analytics: boolean;
  embeds: boolean;
  ts: number;
}

export function parseConsent(raw: string | null | undefined): ConsentState | null {
  if (!raw) return null;
  try {
    const c = JSON.parse(decodeURIComponent(raw));
    if (c && c.v === CONSENT_VERSION && typeof c.analytics === "boolean" && typeof c.embeds === "boolean")
      return c;
  } catch {
    /* ignore */
  }
  return null;
}

export function serializeConsent(c: Omit<ConsentState, "v" | "ts">, now = Date.now()): string {
  return encodeURIComponent(
    JSON.stringify({ v: CONSENT_VERSION, analytics: c.analytics, embeds: c.embeds, ts: now }),
  );
}

export function readConsent(): ConsentState | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`));
  return parseConsent(m?.[1]);
}

export function writeConsent(c: Omit<ConsentState, "v" | "ts">) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${serializeConsent(c)}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event("consentchange"));
}

export function hasConsent(category: ConsentCategory): boolean {
  return readConsent()?.[category] === true;
}
