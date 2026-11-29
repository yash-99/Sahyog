"use client";

import { useEffect } from "react";
import { hasConsent } from "@/lib/consent";

declare global {
  interface Window {
    svAnalyticsEnabled?: boolean;
    dataLayer?: unknown[];
  }
}

/** Decides whether analytics may load: only with analytics consent AND a configured measurement ID. */
export function shouldLoadAnalytics(consented: boolean, gaId: string | undefined): boolean {
  return consented && !!gaId && /^G-[A-Z0-9]{4,12}$/.test(gaId);
}

/**
 * Loads Google Analytics only after the visitor accepts analytics cookies (FR-093, BRD 9).
 * Locally NEXT_PUBLIC_GA_ID is empty, so no analytics script is ever requested.
 * `window.svAnalyticsEnabled` reflects the consent gate (used by tests).
 */
export function AnalyticsLoader({ gaId }: { gaId?: string }) {
  useEffect(() => {
    function apply() {
      const consented = hasConsent("analytics");
      window.svAnalyticsEnabled = consented;
      if (!shouldLoadAnalytics(consented, gaId) || document.getElementById("ga-script")) return;
      const s = document.createElement("script");
      s.id = "ga-script";
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId!)}`;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      const gtag = (...args: unknown[]) => window.dataLayer!.push(args);
      gtag("js", new Date());
      gtag("config", gaId, { anonymize_ip: true });
    }
    apply();
    window.addEventListener("consentchange", apply);
    return () => window.removeEventListener("consentchange", apply);
  }, [gaId]);
  return null;
}
