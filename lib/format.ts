/**
 * Indian number and currency formatting (BRD 10.9).
 * Uses the en-IN locale, which applies lakh/crore digit grouping (12,34,56,789).
 */
const numberFmt = new Intl.NumberFormat("en-IN");
const currencyFmt = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatNumber(value: number): string {
  return numberFmt.format(value);
}

export function formatINR(value: number): string {
  return currencyFmt.format(value);
}

/** Short Indian notation, e.g. 250000 -> "2.5 lakh", 31000000 -> "3.1 crore". */
export function formatIndianShort(value: number): string {
  const abs = Math.abs(value);
  const trim = (n: number) => Number(n.toFixed(1)).toString();
  if (abs >= 1e7) return `${trim(value / 1e7)} crore`;
  if (abs >= 1e5) return `${trim(value / 1e5)} lakh`;
  return formatNumber(value);
}

export const SITE_TIME_ZONE = "Asia/Kolkata";

/** Formats a date for display in India Standard Time, e.g. "28 Nov 2026". */
export function formatDate(date: Date | string, opts: Intl.DateTimeFormatOptions = {}): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: SITE_TIME_ZONE,
    ...opts,
  }).format(d);
}
