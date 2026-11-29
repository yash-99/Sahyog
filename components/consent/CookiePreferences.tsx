"use client";

import { useEffect, useState } from "react";
import { readConsent, writeConsent } from "@/lib/consent";

/** Manage cookie choices (FR-093). Saved in a first-party cookie for 12 months. */
export function CookiePreferences() {
  const [analytics, setAnalytics] = useState(false);
  const [embeds, setEmbeds] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => {
      const c = readConsent();
      setAnalytics(!!c?.analytics);
      setEmbeds(!!c?.embeds);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        writeConsent({ analytics, embeds });
        setSaved(true);
      }}
      className="space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100"
    >
      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-primary-900">Your cookie choices</legend>
        <label className="flex items-start gap-3">
          <input type="checkbox" checked disabled className="mt-0.5 h-6 w-6 shrink-0" />
          <span>
            <span className="font-medium">Essential cookies</span> (always on)
            <span className="block text-sm text-muted">
              Needed for the site to work, for example remembering your cookie choice and keeping staff signed
              in to the admin panel.
            </span>
          </span>
        </label>
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="analytics"
            checked={analytics}
            onChange={(e) => {
              setAnalytics(e.target.checked);
              setSaved(false);
            }}
            className="mt-0.5 h-6 w-6 shrink-0 accent-primary-700"
          />
          <span>
            <span className="font-medium">Analytics cookies</span>
            <span className="block text-sm text-muted">
              Help us understand which pages are useful, using anonymised statistics.
            </span>
          </span>
        </label>
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="embeds"
            checked={embeds}
            onChange={(e) => {
              setEmbeds(e.target.checked);
              setSaved(false);
            }}
            className="mt-0.5 h-6 w-6 shrink-0 accent-primary-700"
          />
          <span>
            <span className="font-medium">Third-party embeds</span>
            <span className="block text-sm text-muted">
              Let videos (YouTube, Vimeo) and maps (Google Maps) load on our pages. These services may set
              their own cookies.
            </span>
          </span>
        </label>
      </fieldset>
      <button
        type="submit"
        className="rounded-full bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800"
      >
        Save choices
      </button>
      <p role="status" className="text-sm text-primary-900">
        {saved ? "Your choices have been saved for 12 months." : ""}
      </p>
    </form>
  );
}
