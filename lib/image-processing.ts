import "server-only";
import sharp from "sharp";

/** Resizes to at most 1920px wide, strips metadata (incl. GPS) and converts to WebP (FR-104, BRD 10.1). */
export async function toWebp(input: Buffer) {
  const pipeline = sharp(input, { failOn: "error", limitInputPixels: 40_000_000 })
    .rotate()
    .resize({ width: 1920, withoutEnlargement: true })
    .webp({ quality: 82 });
  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, size: info.size };
}
