import { describe, expect, it } from "vitest";
import { buildSitemapEntries } from "@/lib/sitemap";
import { redirectTarget } from "@/lib/redirect-lookup";

const d = new Date("2026-11-01T00:00:00Z");
describe("sitemap (Prompt 7.1)", () => {
  const entries = buildSitemapEntries("https://example.org", {
    pages: [
      { slug: "about", updatedAt: d },
      { slug: "privacy-policy", updatedAt: d },
    ],
    programmes: [{ slug: "education", updatedAt: d }],
    campaigns: [{ slug: "plant-a-tree", updatedAt: d }],
    stories: [{ slug: "pond", updatedAt: d }],
    posts: [{ slug: "literacy", updatedAt: d }],
    events: [{ slug: "workshop", updatedAt: d }],
  });
  const urls = entries.map((e) => e.url);

  it("includes the homepage and published content URLs", () => {
    expect(urls).toContain("https://example.org");
    expect(urls).toContain("https://example.org/our-work/education");
    expect(urls).toContain("https://example.org/stories/pond");
    expect(urls).toContain("https://example.org/privacy-policy");
  });
  it("never includes admin or preview routes, and does not duplicate /about", () => {
    expect(urls.some((u) => /\/admin|\/preview|\/api/.test(u))).toBe(false);
    expect(urls.filter((u) => u.endsWith("/about"))).toHaveLength(1);
  });
});

describe("slug redirect targets (Prompt 7.1)", () => {
  it("maps detail routes to entity types", () => {
    expect(redirectTarget("/stories/old-slug")).toEqual({
      entityType: "stories",
      slug: "old-slug",
      prefix: "/stories/",
    });
    expect(redirectTarget("/our-work/old")).toMatchObject({ entityType: "programmes" });
    expect(redirectTarget("/old-page")).toMatchObject({ entityType: "pages", prefix: "/" });
  });
  it("ignores reserved app routes and unsafe paths", () => {
    expect(redirectTarget("/contact")).toBeNull();
    expect(redirectTarget("/admin")).toBeNull();
    expect(redirectTarget("/stories/a/b")).toBeNull();
    expect(redirectTarget("/stories/<script>")).toBeNull();
  });
});
