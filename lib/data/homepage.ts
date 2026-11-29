import "server-only";
import { db } from "@/lib/db";
import { visibleWhere } from "@/lib/scheduling";
import { waysToPartner } from "@/content/homepage";
import { listProgrammes } from "@/lib/data/programmes";
import { listFeaturedCampaigns } from "@/lib/data/campaigns";
import { assetSelect, toImage, toStat } from "@/lib/data/mappers";
import type { HeroSlide, Partner } from "@/lib/types/content";

export const HOMEPAGE_SECTION_KEYS = [
  "hero",
  "impact",
  "programmes",
  "campaigns",
  "accreditations",
  "partners",
  "sdgs",
  "schemes",
  "get-involved",
] as const;
export type HomepageSectionKey = (typeof HOMEPAGE_SECTION_KEYS)[number];

/** Homepage data; section order and visibility are managed in the admin panel (FR-108). */
export async function getHomepage() {
  const now = new Date();
  const [
    sections,
    slides,
    stats,
    programmes,
    featuredCampaigns,
    accreditations,
    partners,
    sdgGoals,
    schemes,
  ] = await Promise.all([
    db.homepageSection.findMany({ orderBy: { displayOrder: "asc" } }),
    db.heroSlide.findMany({
      where: visibleWhere(now),
      orderBy: { displayOrder: "asc" },
      include: { image: assetSelect },
    }),
    db.statistic.findMany({ where: { showOnHomepage: true }, orderBy: { displayOrder: "asc" } }),
    listProgrammes(),
    listFeaturedCampaigns(now),
    db.accreditation.findMany({
      where: visibleWhere(now),
      orderBy: { displayOrder: "asc" },
      include: { logo: assetSelect },
    }),
    db.partner.findMany({
      where: visibleWhere(now),
      orderBy: { displayOrder: "asc" },
      include: { logo: assetSelect },
    }),
    db.sdgGoal.findMany({ where: { enabled: true }, orderBy: { displayOrder: "asc" } }),
    db.governmentScheme.findMany({ where: { enabled: true }, orderBy: { displayOrder: "asc" } }),
  ]);
  const known = new Set<string>(HOMEPAGE_SECTION_KEYS);
  return {
    sections: sections
      .filter((s) => known.has(s.key))
      .map((s) => ({ key: s.key as HomepageSectionKey, enabled: s.enabled })),
    heroSlides: slides
      .filter((s) => s.image)
      .map<HeroSlide>((s) => ({
        id: s.id,
        image: toImage(s.image)!,
        headline: s.headline,
        subtext: s.subtext,
        cta: { label: s.ctaLabel, href: s.ctaHref },
      })),
    stats: stats.map(toStat),
    programmes,
    featuredCampaigns,
    accreditations: accreditations.map((a) => ({
      id: a.id,
      title: a.title,
      description: a.description.replace(/\s*\(placeholder\)$/, ""),
      logo: toImage(a.logo),
      placeholder: a.description.endsWith("(placeholder)"),
    })),
    partners: partners
      .filter((p) => p.logo)
      .map<Partner>((p) => ({
        id: p.id,
        name: p.name,
        logo: toImage(p.logo)!,
        url: p.url,
        category: p.category,
      })),
    sdgGoals: sdgGoals.map((g) => ({
      number: g.number,
      title: g.title,
      color: g.color,
      relatedTo: g.relatedTo ?? "",
    })),
    governmentSchemes: schemes.map((s) => ({ id: s.id, name: s.name, alignment: s.alignment })),
    waysToPartner,
  };
}
