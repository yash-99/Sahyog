import { describe, expect, it } from "vitest";
import { altTextProblems, countImagesMissingAlt } from "@/lib/content-checks";

describe("alt text publish block (FR-104)", () => {
  const doc = (alts: (string | undefined)[]) => ({
    type: "doc",
    content: alts.map((alt) => ({ type: "image", attrs: { src: "/media/x.webp", alt } })),
  });

  it("counts images without alt text in rich text", () => {
    expect(countImagesMissingAlt(doc(["A child reading", "", undefined, "  "]))).toBe(3);
  });

  it("blocks publishing when an image field has empty alt text", () => {
    expect(altTextProblems({ imageFields: [{ label: "Hero image", alt: "" }], richText: [] })).toHaveLength(
      1,
    );
  });

  it("allows publishing when every image has alt text or no image is set", () => {
    expect(
      altTextProblems({
        imageFields: [
          { label: "Hero image", alt: "Pond" },
          { label: "OG image", alt: null },
        ],
        richText: [{ label: "Body", content: doc(["Solar light"]) }],
      }),
    ).toEqual([]);
  });
});
