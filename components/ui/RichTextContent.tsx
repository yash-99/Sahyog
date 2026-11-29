import { renderRichText } from "@/lib/richtext";
import type { RichText } from "@/lib/types/content";

/** Renders CMS rich text. HTML is generated and sanitised on the server (lib/richtext.ts). */
export function RichTextContent({
  content,
  className = "",
}: {
  content: RichText | null | undefined;
  className?: string;
}) {
  const html = renderRichText(content);
  if (!html) return null;
  // Safe: `html` has passed the DOMPurify allowlist in renderRichText.
  return <div className={`prose-content ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
