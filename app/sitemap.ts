import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { visibleWhere } from "@/lib/scheduling";
import { buildSitemapEntries } from "@/lib/sitemap";
import { siteConfig } from "@/lib/site-config";

export const revalidate = 3600;

/** sitemap.xml generated from PUBLISHED content only; admin and preview routes are never included. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const v = visibleWhere(now);
  const sel = { select: { slug: true, updatedAt: true } } as const;
  const [pages, programmes, campaigns, stories, posts, events] = await Promise.all([
    db.page.findMany({ where: v, ...sel }),
    db.programme.findMany({ where: { ...v, parentId: null }, ...sel }),
    db.campaign.findMany({ where: { ...v, startDate: { lte: now } }, ...sel }),
    db.story.findMany({ where: v, ...sel }),
    db.blogPost.findMany({ where: v, ...sel }),
    db.event.findMany({ where: v, ...sel }),
  ]);
  return buildSitemapEntries(siteConfig.url, { pages, programmes, campaigns, stories, posts, events }, now);
}
