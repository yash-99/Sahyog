# Performance report (BRD 10.1, Prompt 7.3)

Measured locally against a production build (`next build && next start`). Lighthouse 12, mobile profile
(simulated slow 4G, 4x CPU slowdown). Transfer sizes are compressed bytes.

## Before and after (homepage)

| Metric                                           | Phase 1 baseline           | Phase 7 before fixes | After fixes                                                    |
| ------------------------------------------------ | -------------------------- | -------------------- | -------------------------------------------------------------- |
| Homepage JavaScript transferred                  | n/a (static page, no data) | 285 KB               | **153 KB**                                                     |
| Lighthouse performance (mobile)                  | n/a                        | 73                   | **95**                                                         |
| Largest Contentful Paint (simulated)             | n/a                        | 3.5 s                | **2.9 s**                                                      |
| Total Blocking Time (simulated)                  | n/a                        | 740 ms               | **10 ms**                                                      |
| Cumulative Layout Shift                          | n/a                        | 0                    | 0                                                              |
| All client chunks (whole app incl. admin editor) | 610 KB raw                 | 1,556 KB raw         | ~1.4 MB raw (admin-only chunks are not loaded on public pages) |

Other pages after fixes: programme page **98**, contact page **97** (Lighthouse mobile performance). SEO and Best Practices
score 100.

## What changed

1. **Removed a ~130 KB crypto polyfill from the public bundle.** Client form components imported field-name constants from a
   module that also imported `node:crypto`. The constants moved to `forms/constants.ts`.
2. **WebP only instead of AVIF (D-007).** AVIF decoding caused an 864 ms main-thread task on throttled CPUs.
3. **Images:** `next/image` everywhere on the public site with `sizes`. The hero's first slide uses `priority` and the rest
   are lazy. Uploads are resized to 1920 px and converted to WebP on upload. Admin pages use `<img>` for thumbnails only.
4. **Third-party content loads lazily:** videos are click-to-play, maps and analytics load only after consent, and no web
   fonts are downloaded (system fonts).
5. **Client components kept minimal:** only interactive pieces are client components (navigation, carousel, counter, forms,
   consent, video). Data fetching and rich-text sanitising run on the server.
6. **Caching:** content pages use ISR (`revalidate = 60`) and are revalidated immediately on admin changes. `/images/*` is
   cached for 30 days, `/media/*` uploads are immutable for 1 year, and Next static assets are immutable by default.

## Remaining issues

- Framework baseline: React DOM (~224 KB raw) and the Next.js client runtime (~133 KB raw) are most of the remaining JS.
- Source photos from the organisation profile are small (often 384 to 640 px wide). They are light, but look soft on large
  screens. Ask the organisation for original photos.
- Measurements are local (TTFB ~50 ms). Re-measure on the Phase 2 host and a real 4G phone before launch.
- Pages with forms are rendered per request (`force-dynamic`) so each visitor gets a fresh anti-spam token.
