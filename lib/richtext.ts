/**
 * Rich text helpers (FR-103).
 *
 * Content is stored as TipTap JSON. On the public site it is rendered to HTML on the server and then
 * sanitised with DOMPurify using a strict allowlist, so stored content can never inject scripts, event
 * handlers, iframes, styles or javascript: URLs, even if the JSON was tampered with in the database.
 */
import "server-only";
import { generateHTML } from "@tiptap/html/server";
import DOMPurify from "isomorphic-dompurify";
import type { JSONContent } from "@tiptap/core";
import { richTextExtensions } from "@/lib/richtext-schema";

export { doc, p, h2, h3, ul, ol, textOf, readingTimeMinutes } from "@/lib/richtext-builders";

const ALLOWED_TAGS = ["p", "h2", "h3", "strong", "em", "ul", "ol", "li", "a", "img", "br", "blockquote"];
const ALLOWED_ATTR = ["href", "src", "alt", "title", "rel", "target"];
const SAFE_HREF = /^(https?:|mailto:|tel:|\/(?!\/)|#)/i;
const SAFE_SRC = /^(\/(?!\/)|https:)/i;

let hooksInstalled = false;
function installHooks() {
  if (hooksInstalled) return;
  hooksInstalled = true;
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      const href = node.getAttribute("href") ?? "";
      if (!SAFE_HREF.test(href)) node.removeAttribute("href");
      if (/^https?:/i.test(href)) {
        node.setAttribute("rel", "noopener noreferrer nofollow");
        node.setAttribute("target", "_blank");
      } else {
        node.removeAttribute("target");
      }
    }
    if (node.tagName === "IMG") {
      const src = node.getAttribute("src") ?? "";
      if (!SAFE_SRC.test(src)) node.remove();
      else {
        node.setAttribute("loading", "lazy");
        if (!node.hasAttribute("alt")) node.setAttribute("alt", "");
      }
    }
  });
}

/** Sanitises an HTML string with the site's strict allowlist. */
export function sanitizeHtml(html: string): string {
  installHooks();
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: [...ALLOWED_ATTR, "loading"],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  });
}

/** Renders TipTap JSON to sanitised HTML. Returns "" for empty or invalid content. */
export function renderRichText(content: JSONContent | null | undefined): string {
  if (!content || content.type !== "doc") return "";
  try {
    return sanitizeHtml(generateHTML(content, richTextExtensions));
  } catch {
    return "";
  }
}
