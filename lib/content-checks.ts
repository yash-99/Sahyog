/**
 * Publish-time content checks (FR-104): every image must have alt text before content is published.
 */
import type { JSONContent } from "@tiptap/core";

/** Returns the number of images in TipTap JSON that have no alt text. */
export function countImagesMissingAlt(node: JSONContent | null | undefined): number {
  if (!node || typeof node !== "object") return 0;
  let count = 0;
  if (node.type === "image") {
    const alt = (node.attrs?.alt as string | undefined)?.trim();
    if (!alt) count++;
  }
  for (const child of node.content ?? []) count += countImagesMissingAlt(child);
  return count;
}

export interface AltCheckInput {
  /** image field label -> asset alt text (null when no image chosen) */
  imageFields: { label: string; alt: string | null; required?: boolean }[];
  richText: { label: string; content: JSONContent | null }[];
}

/** Returns human-readable problems; empty array means the content can be published. */
export function altTextProblems(input: AltCheckInput): string[] {
  const problems: string[] = [];
  for (const f of input.imageFields) {
    if (f.alt !== null && f.alt.trim() === "")
      problems.push(`${f.label}: add alt text to the image before publishing.`);
  }
  for (const r of input.richText) {
    const missing = countImagesMissingAlt(r.content);
    if (missing > 0)
      problems.push(
        `${r.label}: ${missing} image${missing > 1 ? "s" : ""} without alt text. Add alt text before publishing.`,
      );
  }
  return problems;
}
