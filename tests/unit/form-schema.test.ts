import { describe, expect, it } from "vitest";
import { parseResourceForm } from "@/admin/form-schema";
import { getResource } from "@/admin/resources";

const fd = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};
const body = JSON.stringify({
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text: "Hi" }] }],
});

describe("schema-driven form parsing (Prompt 2.3)", () => {
  const pages = getResource("pages")!;

  it("accepts valid input", () => {
    const r = parseResourceForm(pages, fd({ title: "About", slug: "about", body }));
    expect(r.ok).toBe(true);
  });

  it("enforces SEO length limits: meta title 60, description 160 (FR-109)", () => {
    const ok = parseResourceForm(
      pages,
      fd({ title: "A", slug: "a", body, metaTitle: "x".repeat(60), metaDescription: "y".repeat(160) }),
    );
    expect(ok.ok).toBe(true);
    const bad = parseResourceForm(
      pages,
      fd({ title: "A", slug: "a", body, metaTitle: "x".repeat(61), metaDescription: "y".repeat(161) }),
    );
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.errors.metaTitle).toMatch(/60 characters/);
      expect(bad.errors.metaDescription).toMatch(/160 characters/);
    }
  });

  it("rejects bad slugs and missing required fields", () => {
    const r = parseResourceForm(pages, fd({ title: "", slug: "Not A Slug!", body: "" }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.title).toBeDefined();
      expect(r.errors.slug).toMatch(/lowercase/);
      expect(r.errors.body).toBeDefined();
    }
  });

  it("converts campaign dates to IST day boundaries", () => {
    const campaigns = getResource("campaigns")!;
    const r = parseResourceForm(
      campaigns,
      fd({
        title: "C",
        slug: "c",
        description: "d",
        story: body,
        startDate: "2026-12-01",
        endDate: "2026-12-31",
      }),
    );
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect((r.data.startDate as Date).toISOString()).toBe("2026-11-30T18:30:00.000Z");
      expect((r.data.endDate as Date).toISOString()).toBe("2026-12-31T18:29:59.999Z");
      expect(r.data.featured).toBe(false);
    }
  });

  it("rejects non-http URLs (javascript:)", () => {
    const stories = getResource("stories")!;
    const r = parseResourceForm(
      stories,
      fd({ title: "S", slug: "s", category: "c", body, videoUrl: "javascript:alert(1)" }),
    );
    expect(r.ok).toBe(false);
  });
});
