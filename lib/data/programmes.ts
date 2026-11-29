import "server-only";
import { db } from "@/lib/db";
import { visibleWhere } from "@/lib/scheduling";
import { textOf } from "@/lib/richtext-builders";
import type { Programme, RichText } from "@/lib/types/content";
import { assetSelect, toImage, toStat } from "@/lib/data/mappers";

const PLACEHOLDER_IMAGE = { src: "/images/org/brand/logo.png", alt: "" };

/** Published top-level programmes (FR-020). */
export async function listProgrammes() {
  const rows = await db.programme.findMany({
    where: { ...visibleWhere(), parentId: null },
    orderBy: { displayOrder: "asc" },
    include: { heroImage: assetSelect },
  });
  return rows.map((r) => ({
    slug: r.slug,
    name: r.name,
    summary: r.summary,
    heroImage: toImage(r.heroImage) ?? PLACEHOLDER_IMAGE,
  }));
}

type ProgrammeRow = NonNullable<Awaited<ReturnType<typeof loadProgramme>>>;

function loadProgramme(where: { slug: string } | { id: string }, publicOnly: boolean) {
  const now = new Date();
  return db.programme.findFirst({
    where: { ...where, ...(publicOnly ? visibleWhere(now) : {}) },
    include: {
      heroImage: assetSelect,
      ogImage: assetSelect,
      statistics: { orderBy: { displayOrder: "asc" } },
      subProgrammes: {
        where: publicOnly ? visibleWhere(now) : { status: { not: "ARCHIVED" } },
        orderBy: { displayOrder: "asc" },
        include: { heroImage: assetSelect },
      },
      parent: { select: { slug: true, name: true } },
    },
  });
}

export function mapProgramme(r: ProgrammeRow): Programme & { parent: { slug: string; name: string } | null } {
  return {
    slug: r.slug,
    name: r.name,
    summary: r.summary,
    heroImage: toImage(r.heroImage) ?? PLACEHOLDER_IMAGE,
    body: r.body as RichText,
    stats: r.statistics.map(toStat),
    subProgrammes: r.subProgrammes.map((s) => ({
      slug: s.slug,
      name: s.name,
      summary: s.summary,
      image: toImage(s.heroImage),
    })),
    seo: { metaTitle: r.metaTitle, metaDescription: r.metaDescription, ogImage: r.ogImage?.url ?? null },
    parent: r.parent,
  };
}

/** Published programme by slug, or null (drafts return 404 publicly, Prompt 3.1). */
export async function getProgramme(slug: string) {
  const row = await loadProgramme({ slug }, true);
  return row ? mapProgramme(row) : null;
}

/** Any programme by id, for signed previews. */
export async function getProgrammeForPreview(id: string) {
  const row = await loadProgramme({ id }, false);
  return row ? mapProgramme(row) : null;
}

/** Up to 3 published stories linked to the programme (Prompt 3.1). */
export async function relatedStories(programmeSlug: string) {
  const rows = await db.story.findMany({
    where: { ...visibleWhere(), programme: { slug: programmeSlug } },
    orderBy: { publishedAt: "desc" },
    take: 3,
    include: { image: assetSelect },
  });
  return rows.map((s) => ({
    slug: s.slug,
    title: s.title,
    excerpt: s.excerpt ?? textOf(s.body as RichText).slice(0, 160),
    image: toImage(s.image),
  }));
}
