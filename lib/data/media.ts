import "server-only";
import { db } from "@/lib/db";
import { visibleWhere } from "@/lib/scheduling";
import { paginate } from "@/lib/pagination";
import { readingTimeMinutes, textOf } from "@/lib/richtext-builders";
import { assetSelect, toImage } from "@/lib/data/mappers";
import type { RichText } from "@/lib/types/content";

const clean = (s: unknown) => (typeof s === "string" ? s.trim().slice(0, 60) : "");

// ------------------------------------------------------------- Stories (FR-040)
export async function listStories(params: { page?: unknown; category?: unknown }) {
  const category = clean(params.category);
  const where = { ...visibleWhere(), ...(category ? { category } : {}) };
  const total = await db.story.count({ where });
  const p = paginate(params.page, total);
  const [rows, categories] = await Promise.all([
    db.story.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: p.skip,
      take: p.take,
      include: { image: assetSelect },
    }),
    db.story.findMany({
      where: visibleWhere(),
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    }),
  ]);
  return {
    ...p,
    category,
    categories: categories.map((c) => c.category),
    items: rows.map((s) => ({
      slug: s.slug,
      title: s.title,
      excerpt: s.excerpt ?? textOf(s.body as RichText).slice(0, 180),
      category: s.category,
      publishedAt: s.publishedAt!.toISOString(),
      image: toImage(s.image),
    })),
  };
}

export async function getStory(slug: string) {
  const s = await db.story.findFirst({
    where: { slug, ...visibleWhere() },
    include: { image: assetSelect, ogImage: assetSelect },
  });
  if (!s) return null;
  return {
    ...s,
    body: s.body as RichText,
    image: toImage(s.image),
    publishedAt: s.publishedAt!.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}

// ------------------------------------------------------------- Blog (FR-041)
export async function listPosts(params: { page?: unknown; category?: unknown; tag?: unknown }) {
  const category = clean(params.category);
  const tag = clean(params.tag).toLowerCase();
  const where = {
    ...visibleWhere(),
    ...(category ? { category } : {}),
    ...(tag ? { tags: { some: { slug: tag } } } : {}),
  };
  const total = await db.blogPost.count({ where });
  const p = paginate(params.page, total);
  const [rows, categories, tags] = await Promise.all([
    db.blogPost.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: p.skip,
      take: p.take,
      include: { coverImage: assetSelect, tags: { select: { name: true, slug: true } } },
    }),
    db.blogPost.findMany({
      where: visibleWhere(),
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    }),
    db.tag.findMany({
      where: { posts: { some: visibleWhere() } },
      orderBy: { name: "asc" },
      select: { name: true, slug: true },
    }),
  ]);
  return {
    ...p,
    category,
    tag,
    categories: categories.map((c) => c.category),
    tags,
    items: rows.map((b) => ({
      slug: b.slug,
      title: b.title,
      excerpt: b.excerpt ?? textOf(b.body as RichText).slice(0, 180),
      category: b.category,
      author: b.author,
      readingTime: b.readingTime,
      publishedAt: b.publishedAt!.toISOString(),
      image: toImage(b.coverImage),
      tags: b.tags,
    })),
  };
}

export async function getPost(slug: string) {
  const b = await db.blogPost.findFirst({
    where: { slug, ...visibleWhere() },
    include: { coverImage: assetSelect, ogImage: assetSelect, tags: true },
  });
  if (!b) return null;
  return {
    ...b,
    body: b.body as RichText,
    image: toImage(b.coverImage),
    readingTime: b.readingTime || readingTimeMinutes(b.body as RichText),
    publishedAt: b.publishedAt!.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
  };
}

// ------------------------------------------------------------- Press (FR-042)
export async function listPress(params: { page?: unknown }) {
  const where = visibleWhere();
  const total = await db.pressRelease.count({ where });
  const p = paginate(params.page, total);
  const rows = await db.pressRelease.findMany({
    where,
    orderBy: { publishedAt: "desc" },
    skip: p.skip,
    take: p.take,
  });
  return {
    ...p,
    items: rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      summary: r.summary,
      publishedAt: r.publishedAt!.toISOString(),
      pdf: r.fileKey ? { href: `/downloads/press/${r.id}`, size: r.fileSize } : null,
    })),
  };
}

// ------------------------------------------------------------- Media coverage (FR-043)
export async function listCoverageByYear() {
  const rows = await db.mediaCoverage.findMany({ where: visibleWhere(), orderBy: { coverageDate: "desc" } });
  const groups = new Map<number, typeof rows>();
  for (const r of rows) {
    const y = Number(
      new Intl.DateTimeFormat("en-IN", { year: "numeric", timeZone: "Asia/Kolkata" }).format(r.coverageDate),
    );
    groups.set(y, [...(groups.get(y) ?? []), r]);
  }
  return [...groups.entries()].map(([year, items]) => ({ year, items }));
}

// ------------------------------------------------------------- Videos (FR-044)
export async function listVideos() {
  const rows = await db.video.findMany({
    where: visibleWhere(),
    orderBy: { videoDate: "desc" },
    include: { thumbnail: assetSelect },
  });
  return rows.map((v) => ({
    id: v.id,
    title: v.title,
    description: v.description,
    date: v.videoDate.toISOString(),
    provider: v.provider,
    videoId: v.videoId,
    thumbnail: toImage(v.thumbnail),
  }));
}

// ------------------------------------------------------------- Documents (FR-045, FR-053)
export const documentCategoryLabels: Record<string, string> = {
  ANNUAL_REPORT: "Annual reports",
  NEWSLETTER: "Newsletters",
  POLICY: "Policies",
  FINANCIAL: "Audited financials",
  REGISTRATION: "Registration documents",
};

export async function listDocumentsByYear(categories?: string[]) {
  const rows = await db.document.findMany({
    where: {
      ...visibleWhere(),
      ...(categories
        ? {
            category: {
              in: categories as ("ANNUAL_REPORT" | "NEWSLETTER" | "POLICY" | "FINANCIAL" | "REGISTRATION")[],
            },
          }
        : {}),
    },
    orderBy: [{ year: "desc" }, { category: "asc" }, { title: "asc" }],
  });
  const years = [...new Set(rows.map((r) => r.year))];
  return years.map((year) => {
    const inYear = rows.filter((r) => r.year === year);
    const cats = [...new Set(inYear.map((r) => r.category))];
    return {
      year,
      categories: cats.map((c) => ({
        category: c,
        label: documentCategoryLabels[c],
        items: inYear
          .filter((r) => r.category === c)
          .map((d) => ({
            id: d.id,
            title: d.title,
            description: d.description,
            href: d.fileKey ? `/downloads/documents/${d.id}` : null,
            size: d.fileSize,
            format: (d.mimeType ?? "application/pdf").split("/")[1].toUpperCase(),
          })),
      })),
    };
  });
}

// ------------------------------------------------------------- About (FR-051, FR-052, FR-047)
export async function listPeople(group: "LEADERSHIP" | "ADVISOR" | "STAFF") {
  const rows = await db.person.findMany({
    where: { ...visibleWhere(), group },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    include: { photo: assetSelect },
  });
  return rows.map((p) => ({
    id: p.id,
    name: p.name,
    designation: p.designation,
    bio: p.bio,
    photo: toImage(p.photo),
  }));
}

export async function listMilestones() {
  return db.milestone.findMany({ where: visibleWhere(), orderBy: [{ year: "desc" }, { createdAt: "desc" }] });
}

export async function listLocations() {
  const rows = await db.location.findMany({ orderBy: { displayOrder: "asc" } });
  const states = [...new Set(rows.map((r) => r.state))];
  return states.map((state) => ({ state, districts: rows.filter((r) => r.state === state) }));
}

export async function listGallery() {
  const rows = await db.galleryItem.findMany({
    where: visibleWhere(),
    orderBy: { displayOrder: "asc" },
    include: { image: assetSelect },
  });
  return rows.map((g) => ({ id: g.id, caption: g.caption, image: toImage(g.image)! }));
}
