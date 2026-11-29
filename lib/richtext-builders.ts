/**
 * Small builders for writing TipTap JSON in seed/content files, plus text utilities.
 * Safe to import from client and server code.
 */
import type { JSONContent } from "@tiptap/core";

type Inline = string | JSONContent;

const inline = (parts: Inline[]): JSONContent[] =>
  parts.filter((x) => x !== "").map((x) => (typeof x === "string" ? { type: "text", text: x } : x));

export const doc = (...content: JSONContent[]): JSONContent => ({ type: "doc", content });
export const p = (...parts: Inline[]): JSONContent => ({ type: "paragraph", content: inline(parts) });
export const h2 = (text: string): JSONContent => ({
  type: "heading",
  attrs: { level: 2 },
  content: [{ type: "text", text }],
});
export const h3 = (text: string): JSONContent => ({
  type: "heading",
  attrs: { level: 3 },
  content: [{ type: "text", text }],
});
const list =
  (type: "bulletList" | "orderedList") =>
  (...items: Inline[][]): JSONContent => ({
    type,
    content: items.map((parts) => ({ type: "listItem", content: [p(...parts)] })),
  });
export const ul = list("bulletList");
export const ol = list("orderedList");
export const bold = (text: string): JSONContent => ({ type: "text", text, marks: [{ type: "bold" }] });

/** Extracts plain text from TipTap JSON (for search, excerpts and reading time). */
export function textOf(node: JSONContent | null | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.text ?? "";
  const sep = node.type === "paragraph" || node.type === "heading" || node.type === "listItem" ? " " : "";
  return (node.content ?? []).map(textOf).join(sep).replace(/\s+/g, " ").trim();
}

/** Reading time at ~200 words per minute, minimum 1 minute (FR-041). */
export function readingTimeMinutes(content: JSONContent | string | null | undefined): number {
  const text = typeof content === "string" ? content : textOf(content);
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
