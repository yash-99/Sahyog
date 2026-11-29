import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { runDailyJob } from "@/lib/cron";
import { emptyDoc, resetTestDb } from "./helpers";

describe("daily scheduled job (Prompt 3.2)", () => {
  beforeEach(resetTestDb);

  it("publishes scheduled content whose time has passed and leaves future items scheduled", async () => {
    const now = new Date();
    await db.story.create({
      data: {
        title: "due",
        slug: "due",
        category: "c",
        body: emptyDoc,
        status: "SCHEDULED",
        publishedAt: new Date(now.getTime() - 60000),
      },
    });
    await db.story.create({
      data: {
        title: "later",
        slug: "later",
        category: "c",
        body: emptyDoc,
        status: "SCHEDULED",
        publishedAt: new Date(now.getTime() + 3600000),
      },
    });
    const res = await runDailyJob(now);
    expect(res.published.story).toBe(1);
    expect((await db.story.findUnique({ where: { slug: "due" } }))?.status).toBe("PUBLISHED");
    expect((await db.story.findUnique({ where: { slug: "later" } }))?.status).toBe("SCHEDULED");
  });

  it("unfeatures ended campaigns", async () => {
    const now = new Date();
    await db.campaign.create({
      data: {
        title: "old",
        slug: "old",
        description: "d",
        story: emptyDoc,
        startDate: new Date(now.getTime() - 9e8),
        endDate: new Date(now.getTime() - 1000),
        featured: true,
        status: "PUBLISHED",
        publishedAt: new Date(now.getTime() - 9e8),
      },
    });
    const res = await runDailyJob(now);
    expect(res.campaignsUnfeatured).toBe(1);
    expect((await db.campaign.findUnique({ where: { slug: "old" } }))?.featured).toBe(false);
  });
});
