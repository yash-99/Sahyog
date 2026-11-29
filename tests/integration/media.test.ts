import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { listPeople, listPosts, listStories, listDocumentsByYear } from "@/lib/data/media";
import { emptyDoc, resetTestDb } from "./helpers";

const day = 86400000;

describe("listings (Prompts 5.1 to 5.3)", () => {
  beforeEach(resetTestDb);

  it("paginates stories 12 per page, newest first, and filters by category", async () => {
    for (let i = 0; i < 13; i++) {
      await db.story.create({
        data: {
          title: `S${i}`,
          slug: `s${i}`,
          category: i % 2 ? "Health" : "Education",
          body: emptyDoc,
          status: "PUBLISHED",
          publishedAt: new Date(Date.now() - i * day),
        },
      });
    }
    await db.story.create({
      data: { title: "Draft", slug: "draft", category: "Health", body: emptyDoc, status: "DRAFT" },
    });

    const p1 = await listStories({ page: 1 });
    expect(p1.total).toBe(13);
    expect(p1.items).toHaveLength(12);
    expect(p1.items[0].slug).toBe("s0");
    const p2 = await listStories({ page: 2 });
    expect(p2.items.map((s) => s.slug)).toEqual(["s12"]);
    const beyond = await listStories({ page: 5 });
    expect(beyond.page).toBe(2);

    const health = await listStories({ category: "Health" });
    expect(health.total).toBe(6);
    expect(health.items.every((s) => s.category === "Health")).toBe(true);
    expect(health.categories).toEqual(["Education", "Health"]);
  });

  it("filters blog posts by tag", async () => {
    const water = await db.tag.create({ data: { name: "Water", slug: "water" } });
    await db.blogPost.create({
      data: {
        title: "A",
        slug: "a",
        category: "c",
        author: "x",
        body: emptyDoc,
        status: "PUBLISHED",
        publishedAt: new Date(),
        tags: { connect: { id: water.id } },
      },
    });
    await db.blogPost.create({
      data: {
        title: "B",
        slug: "b",
        category: "c",
        author: "x",
        body: emptyDoc,
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });
    const res = await listPosts({ tag: "water" });
    expect(res.items.map((p) => p.slug)).toEqual(["a"]);
  });

  it("respects person display order within each group (FR-051)", async () => {
    await db.person.createMany({
      data: [
        {
          name: "Third",
          designation: "d",
          group: "LEADERSHIP",
          displayOrder: 3,
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
        {
          name: "First",
          designation: "d",
          group: "LEADERSHIP",
          displayOrder: 1,
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
        {
          name: "Second",
          designation: "d",
          group: "LEADERSHIP",
          displayOrder: 2,
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
        {
          name: "Advisor",
          designation: "d",
          group: "ADVISOR",
          displayOrder: 0,
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
      ],
    });
    expect((await listPeople("LEADERSHIP")).map((p) => p.name)).toEqual(["First", "Second", "Third"]);
    await db.person.updateMany({ where: { name: "Third" }, data: { displayOrder: 0 } });
    expect((await listPeople("LEADERSHIP")).map((p) => p.name)).toEqual(["Third", "First", "Second"]);
  });

  it("groups documents by year and category and hides drafts", async () => {
    await db.document.createMany({
      data: [
        {
          title: "AR 2025",
          year: 2025,
          category: "ANNUAL_REPORT",
          fileKey: "documents/2026/01/x.pdf",
          fileSize: 2048,
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
        { title: "Policy", year: 2024, category: "POLICY", status: "PUBLISHED", publishedAt: new Date() },
        { title: "Draft", year: 2025, category: "FINANCIAL", status: "DRAFT" },
      ],
    });
    const groups = await listDocumentsByYear();
    expect(groups.map((g) => g.year)).toEqual([2025, 2024]);
    expect(groups[0].categories[0].items[0]).toMatchObject({ title: "AR 2025", format: "PDF", size: 2048 });
    expect(JSON.stringify(groups)).not.toContain("Draft");
  });
});
