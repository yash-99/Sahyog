"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readConsent, writeConsent } from "@/lib/consent";

/**
 * Cookie consent banner (FR-093) shown on the first visit. Accept all / Reject non-essential / Manage options.
 * Nothing non-essential (analytics, third-party embeds) loads until the visitor chooses.
 * TODO: Legal review required for the banner wording.
 */
export function CookieBanner() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    // Read the cookie after hydration so the server HTML stays cacheable.
    const id = window.setTimeout(() => setOpen(readConsent() === null), 0);
    return () => window.clearTimeout(id);
  }, []);
  if (!open) return null;
  const choose = (all: boolean) => {
    writeConsent({ analytics: all, embeds: all });
    setOpen(false);
  };
  return (
    <section
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white p-4 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] sm:p-6"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-3xl text-sm text-ink">
          <h2 className="text-base font-semibold text-primary-900">Cookies on this website</h2>
          <p className="mt-1 text-muted">
            We use essential cookies to make this site work. With your permission we would also like to use
            analytics cookies to understand how the site is used, and to load videos and maps from other
            websites, which may set their own cookies.{" "}
            <Link href="/cookies" className="font-medium text-primary-700 underline">
              Read about cookies
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => choose(true)}
            className="rounded-full bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800"
          >
            Accept all
          </button>
          <button
            type="button"
            onClick={() => choose(false)}
            className="rounded-full border-2 border-primary-700 px-5 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50"
          >
            Reject non-essential
          </button>
          <Link
            href="/cookies"
            className="rounded-full px-5 py-2.5 text-sm font-semibold text-primary-800 underline hover:bg-primary-50"
          >
            Manage options
          </Link>
        </div>
      </div>
    </section>
  );
}
