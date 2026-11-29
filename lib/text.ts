import { textOf } from "@/lib/richtext-builders";
import type { RichText } from "@/lib/types/content";

export function renderPlainText(content: RichText | null | undefined): string {
  return textOf(content);
}
