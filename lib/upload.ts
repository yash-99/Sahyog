/**
 * Upload validation (FR-104, FR-081). File type is decided by magic bytes, never by the
 * client-supplied name or MIME type. SECURITY: human review required.
 */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export type ImageKind = "jpeg" | "png" | "webp";

export function sniffImage(buf: Uint8Array): ImageKind | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => buf[i] === b))
    return "png";
  if (
    buf.length >= 12 &&
    String.fromCharCode(...buf.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...buf.slice(8, 12)) === "WEBP"
  )
    return "webp";
  return null;
}

export function isPdf(buf: Uint8Array): boolean {
  return buf.length >= 5 && String.fromCharCode(...buf.slice(0, 5)) === "%PDF-";
}

export type UploadCheck = { ok: true } | { ok: false; error: string };

export function checkImageUpload(buf: Uint8Array, size: number): UploadCheck {
  if (size === 0) return { ok: false, error: "The file is empty." };
  if (size > MAX_UPLOAD_BYTES) return { ok: false, error: "Images must be 5 MB or smaller." };
  if (!sniffImage(buf)) return { ok: false, error: "Only JPG, PNG and WebP images are allowed." };
  return { ok: true };
}

export function checkPdfUpload(buf: Uint8Array, size: number): UploadCheck {
  if (size === 0) return { ok: false, error: "The file is empty." };
  if (size > MAX_UPLOAD_BYTES) return { ok: false, error: "PDF files must be 5 MB or smaller." };
  if (!isPdf(buf)) return { ok: false, error: "Only PDF files are allowed." };
  return { ok: true };
}

/** Safe display file name: strips paths and unusual characters. */
export function safeFileName(name: string, fallback = "file"): string {
  const base = name.split(/[\\/]/).pop() ?? fallback;
  const cleaned = base
    .replace(/[^A-Za-z0-9._ -]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 100);
  return cleaned || fallback;
}

export function formatBytes(bytes: number | null | undefined): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
