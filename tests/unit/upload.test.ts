import { describe, expect, it } from "vitest";
import { checkImageUpload, checkPdfUpload, MAX_UPLOAD_BYTES, safeFileName, sniffImage } from "@/lib/upload";

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
const webp = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ");
const gif = new TextEncoder().encode("GIF89a......");
const svg = new TextEncoder().encode(
  '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
);
const pdf = new TextEncoder().encode("%PDF-1.4\n...");

describe("upload validation (Prompt 2.4, FR-081)", () => {
  it("detects allowed image types by magic bytes", () => {
    expect(sniffImage(png)).toBe("png");
    expect(sniffImage(jpg)).toBe("jpeg");
    expect(sniffImage(webp)).toBe("webp");
  });

  it("rejects disallowed types even if renamed (GIF, SVG, PDF as image)", () => {
    expect(checkImageUpload(gif, gif.length).ok).toBe(false);
    expect(checkImageUpload(svg, svg.length).ok).toBe(false);
    expect(checkImageUpload(pdf, pdf.length).ok).toBe(false);
  });

  it("rejects oversized files (over 5 MB)", () => {
    const res = checkImageUpload(png, MAX_UPLOAD_BYTES + 1);
    expect(res).toEqual({ ok: false, error: "Images must be 5 MB or smaller." });
    expect(checkPdfUpload(pdf, MAX_UPLOAD_BYTES + 1).ok).toBe(false);
  });

  it("accepts PDFs only for document uploads", () => {
    expect(checkPdfUpload(pdf, pdf.length).ok).toBe(true);
    expect(checkPdfUpload(png, png.length).ok).toBe(false);
  });

  it("sanitises file names", () => {
    expect(safeFileName("../../etc/passwd")).toBe("passwd");
    expect(safeFileName("My CV (final).pdf")).toBe("My-CV-final.pdf");
  });
});
