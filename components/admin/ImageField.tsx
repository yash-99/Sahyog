"use client";

import { useState } from "react";
import { MediaPicker, type PickedAsset } from "@/components/admin/MediaPicker";

/** Image field: choose/upload an asset and edit its alt text (alt text required before publishing, FR-104). */
export function ImageField({
  name,
  label,
  initial,
  error,
  required,
  help,
}: {
  name: string;
  label: string;
  initial: PickedAsset | null;
  error?: string;
  required?: boolean;
  help?: string;
}) {
  const [asset, setAsset] = useState<PickedAsset | null>(initial);
  const [alt, setAlt] = useState(initial?.alt ?? "");
  const [picking, setPicking] = useState(false);
  const errId = `${name}-error`;
  return (
    <fieldset className="rounded-lg border border-gray-200 p-4" aria-describedby={error ? errId : undefined}>
      <legend className="px-1 text-sm font-medium text-ink">
        {label}
        {required && <span className="text-red-700"> *</span>}
      </legend>
      {help && <p className="text-xs text-muted">{help}</p>}
      <input type="hidden" name={name} value={asset?.id ?? ""} />
      <div className="mt-2 flex flex-wrap items-start gap-4">
        {asset ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset.url} alt="" className="h-28 w-40 rounded-lg object-cover ring-1 ring-gray-200" />
        ) : (
          <div className="flex h-28 w-40 items-center justify-center rounded-lg bg-gray-100 text-xs text-muted">
            No image
          </div>
        )}
        <div className="flex flex-1 flex-col gap-2">
          {asset && (
            <label className="text-sm">
              <span className="font-medium">Alt text</span>{" "}
              <span className="text-xs text-muted">(describe the image; required to publish)</span>
              <input
                name={`${name}__alt`}
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                maxLength={250}
                className={`mt-1 block w-full rounded-lg border px-3 py-2 text-sm ${!alt.trim() ? "border-amber-500" : "border-gray-300"}`}
              />
            </label>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPicking(true)}
              className="rounded-full border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-50"
            >
              {asset ? "Change image" : "Choose or upload"}
            </button>
            {asset && (
              <button
                type="button"
                onClick={() => setAsset(null)}
                className="rounded-full px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
      {error && (
        <p id={errId} className="mt-2 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      {picking && (
        <MediaPicker
          onClose={() => setPicking(false)}
          onPick={(a) => {
            setAsset(a);
            setAlt(a.alt);
            setPicking(false);
          }}
        />
      )}
    </fieldset>
  );
}
