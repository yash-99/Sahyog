/**
 * Slug-change redirects for the proxy (Prompt 7.1). Uses a small pg pool directly (not Prisma) so the proxy bundle
 * stays light. Parameterised query on the (entityType, oldSlug) unique index.
 */
import { Pool } from "pg";

let pool: Pool | null = null;
function getPool() {
  pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 3, idleTimeoutMillis: 30_000 });
  return pool;
}

/** Path prefix -> entity type stored in SlugRedirect (matches admin resource keys). */
export const REDIRECT_ROUTES: Record<string, string> = {
  "our-work": "programmes",
  campaigns: "campaigns",
  stories: "stories",
  blog: "blog",
  events: "events",
};

/** Top-level paths that are app routes, never CMS page slugs. */
const RESERVED = new Set([
  "about",
  "our-work",
  "campaigns",
  "get-involved",
  "careers",
  "contact",
  "events",
  "stories",
  "blog",
  "press",
  "media-coverage",
  "films",
  "gallery",
  "resources",
  "newsletter",
  "cookies",
  "search",
  "admin",
  "api",
  "media",
  "downloads",
  "preview",
  "images",
  "sitemap.xml",
  "robots.txt",
  "favicon.ico",
]);

/** Works out which (entityType, slug) a path refers to, or null if it can't be a renamed content URL. */
export function redirectTarget(
  pathname: string,
): { entityType: string; slug: string; prefix: string } | null {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 2 && REDIRECT_ROUTES[parts[0]] && /^[a-z0-9-]{1,80}$/.test(parts[1])) {
    return { entityType: REDIRECT_ROUTES[parts[0]], slug: parts[1], prefix: `/${parts[0]}/` };
  }
  if (parts.length === 1 && !RESERVED.has(parts[0]) && /^[a-z0-9-]{1,80}$/.test(parts[0])) {
    return { entityType: "pages", slug: parts[0], prefix: "/" };
  }
  return null;
}

export async function findRedirect(entityType: string, slug: string): Promise<string | null> {
  try {
    const res = await getPool().query<{ newSlug: string }>(
      'SELECT "newSlug" FROM "SlugRedirect" WHERE "entityType" = $1 AND "oldSlug" = $2 LIMIT 1',
      [entityType, slug],
    );
    return res.rows[0]?.newSlug ?? null;
  } catch {
    return null; // never break page delivery because of a redirect lookup
  }
}
