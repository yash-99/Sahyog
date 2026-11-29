import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { listOpenJobs } from "@/lib/data/careers";
import { emptyDoc, resetTestDb } from "./helpers";

describe("careers (FR-085, Prompt 4.3)", () => {
  beforeEach(resetTestDb);

  it("hides expired and draft postings automatically", async () => {
    const past = new Date(Date.now() - 86400000);
    const future = new Date(Date.now() + 86400000);
    await db.jobPosting.createMany({
      data: [
        {
          title: "Open",
          slug: "open",
          location: "A",
          type: "FULL_TIME",
          description: emptyDoc,
          closingDate: future,
          status: "PUBLISHED",
          publishedAt: past,
        },
        {
          title: "No date",
          slug: "nodate",
          location: "A",
          type: "INTERNSHIP",
          description: emptyDoc,
          closingDate: null,
          status: "PUBLISHED",
          publishedAt: past,
        },
        {
          title: "Expired",
          slug: "expired",
          location: "A",
          type: "FULL_TIME",
          description: emptyDoc,
          closingDate: past,
          status: "PUBLISHED",
          publishedAt: past,
        },
        {
          title: "Draft",
          slug: "draft",
          location: "A",
          type: "FULL_TIME",
          description: emptyDoc,
          closingDate: future,
          status: "DRAFT",
          publishedAt: null,
        },
      ],
    });
    expect((await listOpenJobs()).map((j) => j.slug).sort()).toEqual(["nodate", "open"]);
  });
});
