import "server-only";
import { db } from "@/lib/db";
import { pruneRateLimits } from "@/lib/rate-limit";

/**
 * Daily scheduled job (Prompt 3.2), run by `npm run cron:daily` or POST /api/cron/daily with the CRON_SECRET.
 * Times are compared in UTC; campaign dates are stored as Asia/Kolkata day boundaries (lib/scheduling.ts).
 * Public queries also check dates, so content never depends on this job alone.
 *  1. SCHEDULED content whose publish time has passed becomes PUBLISHED.
 *  2. Campaigns that have ended lose their featured flag (frees homepage slots) and stay in the archive.
 *  3. Old rate-limit records are pruned.
 */
const SCHEDULABLE = [
  "page",
  "programme",
  "campaign",
  "story",
  "blogPost",
  "pressRelease",
  "mediaCoverage",
  "video",
  "document",
  "person",
  "milestone",
  "partner",
  "accreditation",
  "galleryItem",
  "jobPosting",
  "event",
  "heroSlide",
] as const;

export async function runDailyJob(now = new Date()) {
  const published: Record<string, number> = {};
  for (const model of SCHEDULABLE) {
    const delegate = (
      db as unknown as Record<string, { updateMany(args: unknown): Promise<{ count: number }> }>
    )[model];
    const res = await delegate.updateMany({
      where: { status: "SCHEDULED", publishedAt: { lte: now } },
      data: { status: "PUBLISHED" },
    });
    if (res.count) published[model] = res.count;
  }
  const unfeatured = await db.campaign.updateMany({
    where: { featured: true, endDate: { lt: now } },
    data: { featured: false },
  });
  await pruneRateLimits(now);
  const total = Object.values(published).reduce((a, b) => a + b, 0);
  if (total || unfeatured.count) {
    await db.auditLog.create({
      data: {
        action: "PUBLISH",
        entityType: "scheduler",
        entityId: now.toISOString().slice(0, 10),
        entityLabel: "Daily scheduled job",
        changes: { published, campaignsUnfeatured: unfeatured.count },
      },
    });
  }
  return { published, campaignsUnfeatured: unfeatured.count, ranAt: now.toISOString() };
}
