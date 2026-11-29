"use client";

import { useEffect, useState } from "react";
import { hasConsent } from "@/lib/consent";

/**
 * Optional Google Maps embed (FR-084, FR-052). Third-party: loads only when the feature flag is on AND the visitor
 * has accepted the "third-party embeds" cookie category. Otherwise a plain directions link is shown.
 */
export function MapEmbed({ query, enabled, title }: { query: string; enabled: boolean; title: string }) {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const update = () => setAllowed(hasConsent("embeds"));
    update();
    window.addEventListener("consentchange", update);
    return () => window.removeEventListener("consentchange", update);
  }, []);
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  if (!enabled || !allowed) {
    return (
      <div className="rounded-2xl bg-primary-50 p-6">
        <p className="text-sm text-muted">
          {enabled
            ? "The map is hidden until you allow third-party embeds in cookie settings."
            : "Find us on the map."}
        </p>
        <a
          href={directions}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex rounded-full bg-primary-700 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-800"
        >
          Get directions<span className="sr-only"> (opens Google Maps in a new tab)</span>
        </a>
      </div>
    );
  }
  return (
    <iframe
      title={title}
      src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
      className="aspect-[4/3] w-full rounded-2xl border-0"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  );
}
