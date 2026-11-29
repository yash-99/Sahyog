"use client";

import { useEffect, useRef, useState } from "react";

export interface PickedAsset {
  id: string;
  url: string;
  alt: string;
}

/** Dialog to upload a new image or choose one from the media library. */
export function MediaPicker({ onPick, onClose }: { onPick: (a: PickedAsset) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [assets, setAssets] = useState<PickedAsset[]>([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    ref.current?.showModal();
  }, []);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`/api/admin/assets?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : { assets: [] }))
      .then((d) => setAssets(d.assets ?? []))
      .catch(() => undefined);
    return () => ctrl.abort();
  }, [q]);

  async function upload(file: File) {
    setError(null);
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    setUploading(false);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Upload failed.");
      return;
    }
    onPick(data.asset);
  }

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby="picker-title"
      className="m-auto w-full max-w-3xl rounded-2xl p-0 shadow-2xl backdrop:bg-black/40"
    >
      <div className="p-6">
        <div className="flex items-center justify-between">
          <h2 id="picker-title" className="text-lg font-semibold text-primary-900">
            Choose an image
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-sm hover:bg-gray-100"
          >
            Close
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-4">
          <label className="text-sm font-medium">
            Upload a new image (JPG, PNG or WebP, up to 5 MB)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
              className="mt-1 block text-sm"
            />
          </label>
          <label className="text-sm font-medium">
            Search library
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="mt-1 block rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
            />
          </label>
        </div>
        {uploading && <p className="mt-2 text-sm text-muted">Uploading and converting to WebP…</p>}
        {error && (
          <p role="alert" className="mt-2 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
        <ul className="mt-4 grid max-h-96 grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
          {assets.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => onPick(a)}
                className="block w-full overflow-hidden rounded-lg ring-1 ring-gray-200 hover:ring-primary-500"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={a.url}
                  alt={a.alt || "Image without alt text"}
                  className="aspect-square w-full object-cover"
                  loading="lazy"
                />
                {!a.alt && (
                  <span className="block bg-amber-100 px-1 text-xs text-amber-900">No alt text</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
