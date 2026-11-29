import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { featuredCampaignError } from "@/admin/hooks";
import {
  getCampaign,
  listArchivedCampaigns,
  listCurrentCampaigns,
  listFeaturedCampaigns,
} from "@/lib/data/campaigns";
import { istEndOfDay, istStartOfDay, toIstYmd } from "@/lib/scheduling";
import { emptyDoc, resetTestDb } from "./helpers";

const day = 86400000;
async function campaign(
  slug: string,
  startOffsetDays: number,
  endOffsetDays: number,
  featured = false,
  status: "PUBLISHED" | "DRAFT" = "PUBLISHED",
) {
  const now = Date.now();
  return db.campaign.create({
    data: {
      title: slug,
      slug,
      description: "d",
      story: emptyDoc,
      startDate: istStartOfDay(toIstYmd(new Date(now + startOffsetDays * day))),
      endDate: istEndOfDay(toIstYmd(new Date(now + endOffsetDays * day))),
      featured,
      status,
      publishedAt: new Date(now - day),
    },
  });
}

describe("campaign lifecycle (FR-031, FR-033, Prompt 3.2)", () => {
  beforeEach(resetTestDb);

  it("hides a campaign before its start date", async () => {
    await campaign("future", 2, 10);
    expect(await getCampaign("future")).toBeNull();
    expect(await listCurrentCampaigns()).toHaveLength(0);
  });

  it("moves a campaign whose end date was yesterday to the archive", async () => {
    await campaign("ended", -10, -1);
    expect((await listCurrentCampaigns()).map((c) => c.slug)).not.toContain("ended");
    expect((await listArchivedCampaigns()).map((c) => c.slug)).toContain("ended");
    const page = await getCampaign("ended");
    expect(page?.ended).toBe(true);
  });

  it("keeps a campaign current on its end date", async () => {
    await campaign("today", -3, 0);
    expect((await listCurrentCampaigns()).map((c) => c.slug)).toContain("today");
  });

  it("does not show drafts", async () => {
    await campaign("draft", -1, 5, false, "DRAFT");
    expect(await getCampaign("draft")).toBeNull();
  });

  it("allows at most two featured campaigns", async () => {
    await campaign("f1", -1, 10, true);
    expect(await featuredCampaignError(null)).toBeNull();
    const f2 = await campaign("f2", -1, 10, true);
    expect(await featuredCampaignError(null)).toMatch(/Only 2 campaigns can be featured/);
    // Editing one of the two featured campaigns is still allowed
    expect(await featuredCampaignError(f2.id)).toBeNull();
    expect(await listFeaturedCampaigns()).toHaveLength(2);
  });

  it("ended featured campaigns do not count toward the limit", async () => {
    await campaign("old1", -20, -5, true);
    await campaign("old2", -20, -5, true);
    expect(await featuredCampaignError(null)).toBeNull();
  });
});
