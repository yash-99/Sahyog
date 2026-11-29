/**
 * TipTap extensions shared by the admin editor (client) and the server renderer (FR-103).
 * Keep this list in sync with the sanitiser allowlist in lib/richtext.ts.
 */
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";

export const richTextExtensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    underline: false,
    link: {
      openOnClick: false,
      autolink: true,
      protocols: ["http", "https", "mailto", "tel"],
      HTMLAttributes: { rel: "noopener noreferrer nofollow", target: null },
    },
  }),
  Image.configure({ inline: false, allowBase64: false }),
];
