import type { NextConfig } from "next";

/**
 * Next.js configuration.
 *
 * Decision (docs/DECISIONS.md#d-002): Cache Components is disabled. Content is read from
 * PostgreSQL at request time and publishing is time-based (scheduled/expired content), so the
 * classic route-segment model (dynamic rendering + revalidatePath) is simpler and predictable.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: false,
  // Enables forbidden() for 403 pages in the admin panel (role checks).
  experimental: {
    authInterrupts: true,
    // Resume and PDF uploads go through Server Actions (5 MB limit enforced in code).
    serverActions: { bodySizeLimit: "6mb" },
  },
  poweredByHeader: false,
  serverExternalPackages: ["@node-rs/argon2", "sharp", "pg", "isomorphic-dompurify", "jsdom"],
  images: {
    qualities: [75, 85],
    formats: ["image/webp"],
    // Uploaded media is streamed same-origin through /media/* (see app/media/[...key]/route.ts),
    // so no remote image hosts are needed.
    localPatterns: [{ pathname: "/images/**" }, { pathname: "/media/**" }],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
