# Decisions log

Record of choices made during the build, with the reason. Newest at the bottom.

## D-001: Organisation identity comes from `docs/ShayogDetails.pdf`

The BRD says "Sahyog Vikash Foundation, Halol". The organisation's own profile (`docs/ShayogDetails.pdf`)
and logo use **Sahyog Vikas Foundation**, established 2011, office in Vaghodia (Dist. Vadodara).
The site uses the PDF details because they are the organisation's own material. The name is defined once in
`content/organization.ts` and in the database `SiteSetting`, so it can be changed in one place.
The thrust areas in the PDF (Education, Health, Water Conservation, Waste Management, Environment Conservation,
Infrastructure Development, Community Development) replace the BRD's illustrative programme list (FR-020).

## D-002: Next.js Cache Components disabled

Next.js 16.4 scaffolds with `cacheComponents: true`. This site reads CMS content from PostgreSQL and shows or hides
content based on publish/start/end dates. The classic model (dynamic rendering + `revalidatePath` on publish)
is simpler to reason about and test, so `cacheComponents: false`. Revisit when upgrading to Next 17,
where Cache Components becomes the only model.

## D-003: Patched nodemailer with an npm override

Auth.js v5 beta declares an optional peer range of nodemailer `^7 || ^8`, which has known high-severity
advisories. The project uses nodemailer `^10.6.1` (patched) and an `overrides` entry so npm accepts it.
Auth.js's email provider is not used (credentials provider only), so the peer range does not matter at runtime.
Also `effect` (pulled in by the Prisma CLI) is overridden to `^3.22.5` for a ReDoS advisory.

## D-004: SeaweedFS instead of MinIO for local S3 storage

The official MinIO Docker images are no longer published on Docker Hub. SeaweedFS (Apache-2.0, maintained)
provides an S3-compatible API locally. The app uses the AWS S3 SDK only, so any S3-compatible store
(AWS S3, Cloudflare R2, MinIO) works in Phase 2 by changing `S3_*` variables.

## D-005: System fonts, no Google Fonts

`next/font/google` downloads fonts at build time. Everything runs locally and the pack asks for system fonts,
so the font stack is a single CSS variable (`--font-sans`) in `app/globals.css`.

## D-006: Brand colours derived from the logo

No brand guide exists (BRD open question 4). Colours are derived from the logo: green `#009048` (leaf),
warm orange (hands) and blue `#0078C0` (text). Primary actions use a darker green (`#00703A`) so white text meets WCAG AA.

## D-007: Serve optimised images as WebP only (no AVIF)

Lighthouse (mobile, simulated slow 4G and 4x CPU) scored the homepage 73 with a single 864 ms main-thread task, caused by
AVIF decoding of the hero and card images. Serving WebP only removed the long task: TBT 740 ms → 10 ms, performance 73 → 95.
WebP still meets BRD 10.1 ("modern formats (WebP or AVIF)").

## D-008: Slug-change redirects in the proxy

Prompt 7.1 asks for 301 redirects when a slug changes. Next.js `permanentRedirect()` returns 308, so the redirect is
done in `proxy.ts` with `NextResponse.redirect(url, 301)`. The proxy looks up `SlugRedirect` with one indexed,
parameterised query (plain `pg`, no Prisma) and only for content detail URL patterns.

## D-009: Rate limits stored in PostgreSQL; client IP from X-Forwarded-For

Rate-limit hits are rows in `RateLimitHit` (no Redis needed). The client IP comes from `X-Forwarded-For`, which is only
trustworthy behind a proxy that overwrites it. **Human review needed in Phase 2 hosting**: configure the reverse proxy to
set this header, otherwise per-IP limits can be bypassed (per-email login limits still apply).
