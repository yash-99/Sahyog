import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { toWebp } from "@/lib/image-processing";

describe("image processing (FR-104)", () => {
  it("converts a PNG to WebP and limits width to 1920px", async () => {
    const png = await sharp({ create: { width: 3000, height: 1500, channels: 3, background: "#00703a" } })
      .png()
      .toBuffer();
    const out = await toWebp(png);
    const meta = await sharp(out.data).metadata();
    expect(meta.format).toBe("webp");
    expect(out.width).toBe(1920);
    expect(out.height).toBe(960);
  });
});
