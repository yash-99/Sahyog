/** Builds sitemap entries from published content (Prompt 7.1). Pure function for testing. */
export interface SitemapInput {
  pages: { slug: string; updatedAt: Date }[];
  programmes: { slug: string; updatedAt: Date }[];
  campaigns: { slug: string; updatedAt: Date }[];
  stories: { slug: string; updatedAt: Date }[];
  posts: { slug: string; updatedAt: Date }[];
  events: { slug: string; updatedAt: Date }[];
}

export const STATIC_ROUTES = [
  "/",
  "/about",
  "/about/leadership",
  "/about/advisors",
  "/about/our-people",
  "/about/reach",
  "/about/milestones",
  "/about/governance",
  "/our-work",
  "/campaigns",
  "/campaigns/archive",
  "/get-involved",
  "/get-involved/volunteer",
  "/get-involved/internship",
  "/get-involved/corporate-partnership",
  "/get-involved/school-partnership",
  "/careers",
  "/contact",
  "/stories",
  "/blog",
  "/press",
  "/media-coverage",
  "/films",
  "/events",
  "/gallery",
  "/resources",
  "/newsletter",
  "/cookies",
];

export function buildSitemapEntries(base: string, data: SitemapInput, now = new Date()) {
  const entry = (path: string, lastModified: Date, priority: number) => ({
    url: `${base}${path === "/" ? "" : path}`,
    lastModified,
    priority,
  });
  return [
    ...STATIC_ROUTES.map((p) => entry(p, now, p === "/" ? 1 : 0.6)),
    ...data.pages.filter((p) => p.slug !== "about").map((p) => entry(`/${p.slug}`, p.updatedAt, 0.4)),
    ...data.programmes.map((p) => entry(`/our-work/${p.slug}`, p.updatedAt, 0.8)),
    ...data.campaigns.map((p) => entry(`/campaigns/${p.slug}`, p.updatedAt, 0.7)),
    ...data.stories.map((p) => entry(`/stories/${p.slug}`, p.updatedAt, 0.6)),
    ...data.posts.map((p) => entry(`/blog/${p.slug}`, p.updatedAt, 0.5)),
    ...data.events.map((p) => entry(`/events/${p.slug}`, p.updatedAt, 0.5)),
  ];
}
