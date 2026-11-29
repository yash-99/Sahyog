"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function UploadButton() {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function upload(file: File, alt: string) {
    setBusy(true);
    setMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("alt", alt);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) setMsg(data.error ?? "Upload failed.");
    else {
      setMsg("Uploaded and converted to WebP.");
      router.refresh();
    }
  }
  return (
    <form
      className="flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100"
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget.elements.namedItem("file") as HTMLInputElement;
        const a = e.currentTarget.elements.namedItem("alt") as HTMLInputElement;
        if (f.files?.[0]) upload(f.files[0], a.value);
      }}
    >
      <label className="text-sm font-medium">
        Image (JPG, PNG or WebP, max 5 MB)
        <input
          name="file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          className="mt-1 block text-sm"
        />
      </label>
      <label className="text-sm font-medium">
        Alt text
        <input
          name="alt"
          maxLength={250}
          className="mt-1 block w-72 rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
        />
      </label>
      <button
        type="submit"
        disabled={busy}
        className="rounded-full bg-primary-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {busy ? "Uploading…" : "Upload"}
      </button>
      {msg && (
        <p role="status" className="w-full text-sm">
          {msg}
        </p>
      )}
    </form>
  );
}
