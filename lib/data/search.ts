import "server-only";
import { db } from "@/lib/db";
import { visibleWhere } from "@/lib/scheduling";

export interface SearchHit {
  type: "Page" | "Programme" | "Story" | "Blog post" | "Campaign";
  title: string;
  href: string;
  snippet: string;
}

/** Site-wide search (FR-007) across pages, programmes, campaigns, stories and blog posts. Parameterised queries only. */
export async function searchSite(raw: string, limit = 10): Promise<SearchHit[]> {
  const q = raw.trim().slice(0, 100);
  if (q.length < 2) return [];
  const c = { contains: q, mode: "insensitive" as const };
  const v = visibleWhere();
  const now = new Date();
  const [pages, programmes, campaigns, stories, posts] = await Promise.all([
    db.page.findMany({
      where: { ...v, OR: [{ title: c }, { summary: c }] },
      take: limit,
      select: { slug: true, title: true, summary: true },
    }),
    db.programme.findMany({
      where: { ...v, OR: [{ name: c }, { summary: c }] },
      take: limit,
      select: { slug: true, name: true, summary: true, parent: { select: { slug: true } } },
    }),
    db.campaign.findMany({
      where: { ...v, startDate: { lte: now }, OR: [{ title: c }, { description: c }] },
      take: limit,
      select: { slug: true, title: true, description: true },
    }),
    db.story.findMany({
      where: { ...v, OR: [{ title: c }, { excerpt: c }, { category: c }] },
      take: limit,
      orderBy: { publishedAt: "desc" },
      select: { slug: true, title: true, excerpt: true },
    }),
    db.blogPost.findMany({
      where: { ...v, OR: [{ title: c }, { excerpt: c }, { category: c }, { tags: { some: { name: c } } }] },
      take: limit,
      orderBy: { publishedAt: "desc" },
      select: { slug: true, title: true, excerpt: true },
    }),
  ]);
  return [
    ...programmes.map<SearchHit>((p) => ({
      type: "Programme",
      title: p.name,
      href: p.parent ? `/our-work/${p.parent.slug}#${p.slug}` : `/our-work/${p.slug}`,
      snippet: p.summary,
    })),
    ...pages.map<SearchHit>((p) => ({
      type: "Page",
      title: p.title,
      href: p.slug === "about" ? "/about" : `/${p.slug}`,
      snippet: p.summary ?? "",
    })),
    ...campaigns.map<SearchHit>((p) => ({
      type: "Campaign",
      title: p.title,
      href: `/campaigns/${p.slug}`,
      snippet: p.description,
    })),
    ...stories.map<SearchHit>((p) => ({
      type: "Story",
      title: p.title,
      href: `/stories/${p.slug}`,
      snippet: p.excerpt ?? "",
    })),
    ...posts.map<SearchHit>((p) => ({
      type: "Blog post",
      title: p.title,
      href: `/blog/${p.slug}`,
      snippet: p.excerpt ?? "",
    })),
  ];
}
