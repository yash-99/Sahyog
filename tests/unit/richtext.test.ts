import { describe, expect, it } from "vitest";
import { renderRichText, sanitizeHtml } from "@/lib/richtext";
import { doc, p, readingTimeMinutes } from "@/lib/richtext-builders";

describe("rich text rendering and sanitising (FR-103, Prompt 2.4)", () => {
  it("renders TipTap JSON to HTML", () => {
    expect(renderRichText(doc(p("Hello")))).toBe("<p>Hello</p>");
  });

  it("strips scripts, event handlers, iframes and javascript: links", () => {
    const dirty =
      '<p onclick="steal()">Hi<script>alert(1)</script></p><iframe src="https://evil"></iframe><a href="javascript:alert(1)">x</a><img src="x" onerror="alert(1)"><style>body{}</style>';
    const clean = sanitizeHtml(dirty);
    expect(clean).not.toMatch(/script|onclick|onerror|iframe|javascript:|<style/i);
    expect(clean).toContain("<p>Hi</p>");
  });

  it("forces safe rel/target on external links", () => {
    const clean = sanitizeHtml('<a href="https://example.org">x</a>');
    expect(clean).toContain('rel="noopener noreferrer nofollow"');
    expect(clean).toContain('target="_blank"');
  });

  it("drops protocol-relative and data: image sources", () => {
    expect(sanitizeHtml('<img src="//evil.example/x.png" alt="x">')).not.toContain("<img");
    expect(sanitizeHtml('<img src="data:image/png;base64,AAAA" alt="x">')).not.toContain("<img");
  });

  it("returns empty string for invalid content", () => {
    expect(renderRichText(null)).toBe("");
    expect(renderRichText({ type: "nope" })).toBe("");
  });

  it("estimates reading time at ~200 wpm", () => {
    expect(readingTimeMinutes("word ".repeat(600))).toBe(3);
    expect(readingTimeMinutes("")).toBe(1);
  });
});
