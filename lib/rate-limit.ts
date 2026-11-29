import "server-only";
import { db } from "@/lib/db";

/**
 * Fixed-window rate limiting stored in PostgreSQL (works across processes, no extra infrastructure).
 * Used for login (5 per 15 minutes per IP and per email) and public forms (FR-088).
 */
export interface RateLimitRule {
  limit: number;
  windowMs: number;
}

export const RULES = {
  login: { limit: 5, windowMs: 15 * 60 * 1000 },
  form: { limit: 5, windowMs: 10 * 60 * 1000 },
  newsletter: { limit: 5, windowMs: 10 * 60 * 1000 },
  upload: { limit: 60, windowMs: 10 * 60 * 1000 },
} satisfies Record<string, RateLimitRule>;

export async function countHits(key: string, rule: RateLimitRule, now = new Date()): Promise<number> {
  return db.rateLimitHit.count({
    where: { key, createdAt: { gt: new Date(now.getTime() - rule.windowMs) } },
  });
}

export async function isLimited(keys: string[], rule: RateLimitRule, now = new Date()): Promise<boolean> {
  const counts = await Promise.all(keys.map((k) => countHits(k, rule, now)));
  return counts.some((c) => c >= rule.limit);
}

export async function recordHit(keys: string[]): Promise<void> {
  await db.rateLimitHit.createMany({ data: keys.map((key) => ({ key })) });
}

/** Records a hit and reports whether the caller was already over the limit. */
export async function consume(keys: string[], rule: RateLimitRule): Promise<{ limited: boolean }> {
  if (await isLimited(keys, rule)) return { limited: true };
  await recordHit(keys);
  return { limited: false };
}

/** Removes hits older than a day (called from the daily cron). */
export async function pruneRateLimits(now = new Date()) {
  await db.rateLimitHit.deleteMany({
    where: { createdAt: { lt: new Date(now.getTime() - 24 * 60 * 60 * 1000) } },
  });
}
