"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { useState } from "react";
import { richTextExtensions } from "@/lib/richtext-schema";
import { MediaPicker, type PickedAsset } from "@/components/admin/MediaPicker";

/**
 * Rich text editor (FR-103): H2, H3, bold, italic, bulleted and numbered lists, links and images.
 * Content is stored as TipTap JSON in a hidden input; the server sanitises it again when rendering.
 */
export function RichTextEditor({
  name,
  label,
  initial,
  invalid,
  describedBy,
}: {
  name: string;
  label: string;
  initial: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  const [json, setJson] = useState(
    initial || JSON.stringify({ type: "doc", content: [{ type: "paragraph" }] }),
  );
  const [picking, setPicking] = useState(false);
  const editor = useEditor({
    extensions: richTextExtensions,
    content: (() => {
      try {
        return JSON.parse(json);
      } catch {
        return "";
      }
    })(),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose-content min-h-[220px] px-4 py-3 focus:outline-none",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        ...(describedBy ? { "aria-describedby": describedBy } : {}),
        ...(invalid ? { "aria-invalid": "true" } : {}),
      },
    },
    onUpdate: ({ editor: e }) => setJson(JSON.stringify(e.getJSON())),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            h2: e.isActive("heading", { level: 2 }),
            h3: e.isActive("heading", { level: 3 }),
            bold: e.isActive("bold"),
            italic: e.isActive("italic"),
            bullet: e.isActive("bulletList"),
            ordered: e.isActive("orderedList"),
            link: e.isActive("link"),
          }
        : null,
  });

  const btn = (active: boolean | undefined) =>
    `rounded px-2 py-1 text-sm font-medium ${active ? "bg-primary-700 text-white" : "text-ink hover:bg-gray-100"}`;

  function setLink() {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL (https://…, mailto:… or /page)", prev ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!/^(https?:|mailto:|tel:|\/)/i.test(url)) {
      window.alert("Use a link that starts with https://, mailto:, tel: or /");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  function insertImage(asset: PickedAsset) {
    setPicking(false);
    const alt = window.prompt(
      "Describe this image for people who cannot see it (alt text). Required before publishing.",
      asset.alt || "",
    );
    editor
      ?.chain()
      .focus()
      .setImage({ src: asset.url, alt: alt ?? "" })
      .run();
  }

  return (
    <div
      className={`overflow-hidden rounded-lg border bg-white ${invalid ? "border-red-600" : "border-gray-300"}`}
    >
      <div
        role="toolbar"
        aria-label={`${label} formatting`}
        className="flex flex-wrap gap-1 border-b border-gray-200 bg-gray-50 p-1.5"
      >
        <button
          type="button"
          className={btn(state?.h2)}
          aria-pressed={!!state?.h2}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </button>
        <button
          type="button"
          className={btn(state?.h3)}
          aria-pressed={!!state?.h3}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          H3
        </button>
        <button
          type="button"
          className={btn(state?.bold)}
          aria-pressed={!!state?.bold}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <strong>B</strong>
          <span className="sr-only">Bold</span>
        </button>
        <button
          type="button"
          className={btn(state?.italic)}
          aria-pressed={!!state?.italic}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <em>I</em>
          <span className="sr-only">Italic</span>
        </button>
        <button
          type="button"
          className={btn(state?.bullet)}
          aria-pressed={!!state?.bullet}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          • List
        </button>
        <button
          type="button"
          className={btn(state?.ordered)}
          aria-pressed={!!state?.ordered}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          1. List
        </button>
        <button type="button" className={btn(state?.link)} aria-pressed={!!state?.link} onClick={setLink}>
          Link
        </button>
        <button type="button" className={btn(false)} onClick={() => setPicking(true)}>
          Image
        </button>
      </div>
      <EditorContent editor={editor} />
      <input type="hidden" name={name} value={json} />
      {picking && <MediaPicker onPick={insertImage} onClose={() => setPicking(false)} />}
    </div>
  );
}
