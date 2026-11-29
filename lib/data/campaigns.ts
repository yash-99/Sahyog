import "server-only";
import { db } from "@/lib/db";
import { MAX_FEATURED_CAMPAIGNS, visibleWhere } from "@/lib/scheduling";
import type { Campaign, RichText } from "@/lib/types/content";
import { assetSelect, toImage } from "@/lib/data/mappers";

const include = {
  image: assetSelect,
  ogImage: assetSelect,
  programme: { select: { slug: true, name: true } },
} as const;
type Row = NonNullable<Awaited<ReturnType<typeof db.campaign.findFirst<{ include: typeof include }>>>>;

export function mapCampaign(c: Row): Campaign {
  return {
    slug: c.slug,
    title: c.title,
    description: c.description,
    story: c.story as RichText,
    image: toImage(c.image),
    videoUrl: c.videoUrl,
    startDate: c.startDate.toISOString(),
    endDate: c.endDate.toISOString(),
    featured: c.featured,
    programme: c.programme,
    seo: { metaTitle: c.metaTitle, metaDescription: c.metaDescription, ogImage: c.ogImage?.url ?? null },
  };
}

/**
 * Public campaign by slug (FR-031): hidden before its start date; after its end date it is still
 * reachable (archive) and flagged as ended.
 */
export async function getCampaign(slug: string, now = new Date()) {
  const c = await db.campaign.findFirst({
    where: { slug, ...visibleWhere(now), startDate: { lte: now } },
    include,
  });
  return c ? { campaign: mapCampaign(c), ended: c.endDate < now } : null;
}

export async function getCampaignForPreview(id: string) {
  const c = await db.campaign.findUnique({ where: { id }, include });
  return c ? mapCampaign(c) : null;
}

/** Running campaigns (started, not ended). */
export async function listCurrentCampaigns(now = new Date()) {
  const rows = await db.campaign.findMany({
    where: { ...visibleWhere(now), startDate: { lte: now }, endDate: { gte: now } },
    orderBy: [{ featured: "desc" }, { endDate: "asc" }],
    include,
  });
  return rows.map(mapCampaign);
}

/** Ended campaigns (FR-031 archive). */
export async function listArchivedCampaigns(now = new Date()) {
  const rows = await db.campaign.findMany({
    where: { ...visibleWhere(now), endDate: { lt: now } },
    orderBy: { endDate: "desc" },
    include,
  });
  return rows.map(mapCampaign);
}

/** Featured running campaigns for the homepage (FR-033), at most two. */
export async function listFeaturedCampaigns(now = new Date()) {
  const rows = await db.campaign.findMany({
    where: { ...visibleWhere(now), featured: true, startDate: { lte: now }, endDate: { gte: now } },
    orderBy: { endDate: "asc" },
    take: MAX_FEATURED_CAMPAIGNS,
    include,
  });
  return rows.map(mapCampaign);
}
