import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { findRedirect, redirectTarget } from "@/lib/redirect-lookup";

/**
 * Proxy (Next.js 16 replacement for middleware).
 * 1. Optimistic auth check: unauthenticated requests to /admin/* go to /admin/login. Real authorization happens in
 *    every admin page and server action (lib/session.ts). SECURITY: human review required.
 * 2. 301 redirects for content whose slug changed (Prompt 7.1), looked up in SlugRedirect.
 * 3. noindex + no-store headers for admin and preview pages.
 */
export const proxy = auth(async (req) => {
  const { pathname, search } = req.nextUrl;

  if (pathname.startsWith("/admin")) {
    if (pathname !== "/admin/login" && !req.auth?.user) {
      const url = new URL("/admin/login", req.nextUrl);
      url.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(url);
    }
  } else if (!pathname.startsWith("/preview")) {
    const target = redirectTarget(pathname);
    if (target) {
      const newSlug = await findRedirect(target.entityType, target.slug);
      if (newSlug && newSlug !== target.slug) {
        return NextResponse.redirect(new URL(`${target.prefix}${newSlug}${search}`, req.nextUrl), 301);
      }
    }
    return NextResponse.next();
  }

  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "no-store");
  return res;
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/preview/:path*",
    "/our-work/:slug",
    "/campaigns/:slug",
    "/stories/:slug",
    "/blog/:slug",
    "/events/:slug",
    "/:slug",
  ],
};
