/**
 * Publishing and campaign date rules (FR-031, Prompt 3.2). Time zone: Asia/Kolkata (UTC+05:30, no DST).
 * Campaign dates are calendar days: a campaign runs from 00:00 IST on its start date
 * to 23:59:59.999 IST on its end date.
 */
export const IST_OFFSET_MINUTES = 330;
const IST_MS = IST_OFFSET_MINUTES * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

/** "YYYY-MM-DD" -> start of that day in IST, as a UTC Date. */
export function istStartOfDay(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d) - IST_MS);
}

/** "YYYY-MM-DD" -> last millisecond of that day in IST. */
export function istEndOfDay(ymd: string): Date {
  return new Date(istStartOfDay(ymd).getTime() + DAY - 1);
}

/** Date -> "YYYY-MM-DD" in IST. */
export function toIstYmd(date: Date): string {
  return new Date(date.getTime() + IST_MS).toISOString().slice(0, 10);
}

/** "YYYY-MM-DDTHH:mm" entered by an editor in IST -> UTC Date. */
export function istLocalToDate(local: string): Date {
  const [datePart, timePart = "00:00"] = local.split("T");
  const [hh, mm] = timePart.split(":").map(Number);
  return new Date(istStartOfDay(datePart).getTime() + (hh * 60 + mm) * 60 * 1000);
}

/** Date -> "YYYY-MM-DDTHH:mm" in IST (for datetime-local inputs). */
export function toIstLocal(date: Date): string {
  return new Date(date.getTime() + IST_MS).toISOString().slice(0, 16);
}

export type CampaignPhase = "upcoming" | "active" | "ended";

export function campaignPhase(c: { startDate: Date; endDate: Date }, now = new Date()): CampaignPhase {
  if (now < c.startDate) return "upcoming";
  if (now > c.endDate) return "ended";
  return "active";
}

export type StatusLike = "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";

/**
 * Whether content is publicly visible now. SCHEDULED content becomes visible at `publishedAt` even if the
 * daily job has not run yet, so visibility never depends on the job alone.
 */
export function isPubliclyVisible(
  item: { status: StatusLike; publishedAt: Date | null },
  now = new Date(),
): boolean {
  if (item.status !== "PUBLISHED" && item.status !== "SCHEDULED") return false;
  return item.publishedAt !== null && item.publishedAt <= now;
}

/** Prisma `where` fragment matching publicly visible content (same rule as isPubliclyVisible). */
export function visibleWhere(now = new Date()) {
  return {
    status: { in: ["PUBLISHED", "SCHEDULED"] as ("PUBLISHED" | "SCHEDULED")[] },
    publishedAt: { lte: now },
  };
}

export const MAX_FEATURED_CAMPAIGNS = 2;
