/** Site-wide configuration that is not editorial content. */
export const siteConfig = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  timeZone: "Asia/Kolkata",
  features: {
    /** FR-052: map embed on the Reach page (third-party; needs consent). Off by default for local-only builds. */
    reachMap: false,
    /** FR-084: Google Maps embed on the Contact page. Off by default; address + directions link shown instead. */
    contactMap: false,
    /** FR-009: auto-scrolling partner strip on desktop. */
    partnerMarquee: true,
  },
} as const;
