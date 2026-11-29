# Requirements trace (BRD section 7) and test coverage (Prompt 8.1, 8.3)

Status: **Done** = implemented and tested · **Partial** = implemented with a known gap · **Not started**.
Test files: `tests/unit/*` and `tests/integration/*` (Vitest, `npm test`), `tests/e2e/*` (Playwright, `npm run test:e2e`).

## 7.1 Public website: general

| ID     | Pri | Implementation                                                                            | Tests                                                                    | Status                           |
| ------ | --- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------- |
| FR-001 | M   | `components/home/HeroCarousel.tsx`, slides in `HeroSlide` (admin: Homepage → Hero slides) | e2e `a11y.spec` (reduced motion), `navigation.spec`                      | Done                             |
| FR-002 | M   | `components/home/ImpactCounter.tsx`, `Statistic.showOnHomepage`                           | e2e `content.spec` (counter + updated date)                              | Done                             |
| FR-003 | M   | `components/layout/Header.tsx`, `DesktopNav`, `MobileNav`; `NavigationItem`               | e2e `navigation.spec`, `critical.spec` (reorder in admin shows publicly) | Done                             |
| FR-004 | M   | Header CTA, always visible                                                                | e2e `navigation.spec` (visible at 375 px)                                | Done                             |
| FR-005 | M   | `components/layout/Footer.tsx`, organisation settings                                     | e2e `critical.spec` (address, phone, email, legal links)                 | Done                             |
| FR-006 | S   | `components/layout/WhatsAppButton.tsx`, toggle in Organisation settings (off by default)  | none                                                                     | Done (untested)                  |
| FR-007 | S   | `/search`, `lib/data/search.ts`                                                           | e2e `media.spec`                                                         | Done                             |
| FR-008 | M   | `components/home/Accreditations.tsx`, `Accreditation`                                     | e2e `critical.spec`                                                      | Done (content placeholder)       |
| FR-009 | M   | `components/home/PartnerWall.tsx`, `Partner` (7 real partners)                            | e2e `critical.spec`                                                      | Done                             |
| FR-010 | S   | `components/home/SdgRow.tsx`, `SdgGoal`                                                   | axe homepage                                                             | Done (mapping to be confirmed)   |
| FR-011 | S   | `components/home/GovernmentSchemes.tsx`, `GovernmentScheme`                               | e2e `critical.spec` (section toggle)                                     | Done (alignment to be confirmed) |

## 7.2 Programme pages

| ID     | Pri | Implementation                                                                              | Tests                                               | Status |
| ------ | --- | ------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------ |
| FR-020 | M   | `/our-work`, `/our-work/[slug]`. 7 thrust areas from the organisation profile (D-001)       | e2e `navigation.spec`, `content.spec`               | Done   |
| FR-021 | M   | `components/templates/ProgrammePage.tsx` (summary, hero, body, stats, related stories, CTA) | e2e `navigation.spec`, axe programme page           | Done   |
| FR-022 | S   | `Programme.parentId` sub-programmes (24 initiatives)                                        | integration via data layer; e2e renders initiatives | Done   |
| FR-023 | M   | `Statistic.programmeId`, same records as the homepage                                       | e2e `content.spec`                                  | Done   |

## 7.3 Campaigns

| ID     | Pri | Implementation                                                                         | Tests                                                                                 | Status |
| ------ | --- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------ |
| FR-030 | M   | `components/templates/CampaignPage.tsx`, `Campaign`                                    | e2e `navigation.spec`                                                                 | Done   |
| FR-031 | M   | `lib/data/campaigns.ts` date rules (Asia/Kolkata), `/campaigns/archive`, `lib/cron.ts` | unit `scheduling.test`; integration `campaigns.test`, `cron.test`; e2e `content.spec` | Done   |
| FR-033 | M   | Featured flag, max 2 (`admin/hooks.ts`)                                                | integration `campaigns.test`; e2e `content.spec`                                      | Done   |

## 7.4 Impact, stories and media

| ID     | Pri | Implementation                                                      | Tests                                                            | Status |
| ------ | --- | ------------------------------------------------------------------- | ---------------------------------------------------------------- | ------ |
| FR-040 | M   | `/stories`, `/stories/[slug]`                                       | integration `media.test` (pagination, filter); e2e `media.spec`  | Done   |
| FR-041 | M   | `/blog`, `/blog/[slug]` (categories, tags, author, reading time)    | integration `media.test`; unit `richtext.test`; e2e `media.spec` | Done   |
| FR-042 | M   | `/press`, `/downloads/press/[id]` (published only)                  | e2e `media.spec`                                                 | Done   |
| FR-043 | M   | `/media-coverage` grouped by year                                   | axe scan                                                         | Done   |
| FR-044 | M   | `/films`, `components/ui/VideoEmbed.tsx` (allowlist, click-to-play) | unit `video.test`; e2e `media.spec`, `consent.spec`              | Done   |
| FR-045 | M   | `/resources`, `components/templates/DocumentLibrary.tsx`            | integration `media.test`; e2e `media.spec`                       | Done   |
| FR-046 | S   | `/events`, `/events/[slug]`                                         | e2e `forms.spec` (external link attributes)                      | Done   |
| FR-047 | S   | `/about/milestones`                                                 | axe scan                                                         | Done   |

## 7.5 About and governance

| ID     | Pri | Implementation                                                 | Tests                                    | Status                                         |
| ------ | --- | -------------------------------------------------------------- | ---------------------------------------- | ---------------------------------------------- |
| FR-050 | M   | `/about` (CMS page)                                            | e2e `navigation.spec`                    | Done                                           |
| FR-051 | M   | `/about/leadership`, `/advisors`, `/our-people` (`PeopleGrid`) | integration `media.test` (display order) | Done (profiles placeholder)                    |
| FR-052 | S   | `/about/reach` (locations; map behind a flag)                  | axe scan                                 | Done                                           |
| FR-053 | M   | `/about/governance` (registration details, downloads)          | e2e `critical.spec`                      | Partial: registration numbers not supplied yet |
| FR-054 | S   | `/child-rights`, `/civic-driven-change` (CMS pages)            | axe scan                                 | Done (content placeholder)                     |

## 7.6 Forms and engagement

| ID     | Pri | Implementation                                                | Tests                                                                            | Status                                           |
| ------ | --- | ------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------ |
| FR-080 | M   | `forms/*` VOLUNTEER, `/get-involved/volunteer`                | unit `forms.test`; integration `forms.test`; e2e `forms.spec`                    | Done                                             |
| FR-081 | M   | INTERNSHIP with PDF resume (private bucket)                   | integration `forms.test`; e2e `critical.spec`                                    | Partial: virus scan TODO (SECURITY_REVIEW H2)    |
| FR-082 | M   | CORPORATE, `/get-involved/corporate-partnership`              | unit `forms.test`                                                                | Done                                             |
| FR-083 | M   | SCHOOL, `/get-involved/school-partnership`                    | unit `forms.test`                                                                | Done                                             |
| FR-084 | M   | `/contact` (address, phone, email, map link or embed, form)   | integration `forms.test`; e2e `forms.spec`, axe                                  | Done (map embed off by default; directions link) |
| FR-085 | M   | `/careers`, `/careers/apply`                                  | integration `careers.test`; e2e `forms.spec`                                     | Done                                             |
| FR-086 | M   | `lib/newsletter.ts` double opt-in, unsubscribe in every email | integration `newsletter.test`; e2e `forms.spec`                                  | Done                                             |
| FR-087 | M   | Per-form inbox (`FORM_INBOX_*`), admin submissions            | unit `forms.test` (routing, subject); integration `forms.test`; e2e `forms.spec` | Done                                             |
| FR-088 | M   | Honeypot, minimum time, per-IP rate limit (CAPTCHA hook TODO) | unit `forms.test`; integration `forms.test`; e2e `forms.spec`                    | Done                                             |

## 7.7 Legal and policy pages

| ID     | Pri | Implementation                                                 | Tests                                   | Status                                    |
| ------ | --- | -------------------------------------------------------------- | --------------------------------------- | ----------------------------------------- |
| FR-090 | M   | `/privacy-policy` (editable page, last-updated date)           | e2e `consent.spec`                      | Done (placeholder, legal review required) |
| FR-092 | M   | `/terms` with copyright notice                                 | e2e `consent.spec`                      | Done (placeholder, legal review required) |
| FR-093 | M   | `components/consent/*`, `/cookies`, analytics and embeds gated | unit `consent.test`; e2e `consent.spec` | Done                                      |

## 7.8 Admin panel (CMS)

| ID     | Pri | Implementation                                                               | Tests                                                                                | Status                                                 |
| ------ | --- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| FR-100 | M   | Auth.js credentials + Argon2id, rate limit                                   | integration `login.test`; e2e `admin.spec`                                           | Partial: optional 2FA not started (`docs/todo-2fa.md`) |
| FR-101 | M   | `lib/rbac.ts` (5 roles), `lib/session.ts`                                    | unit `rbac.test`; e2e `admin.spec`, `critical.spec`                                  | Done                                                   |
| FR-102 | M   | Generic CRUD for 22 content types (`admin/resources.ts`, `admin/actions.ts`) | e2e `admin.spec`, `critical.spec` (schedule)                                         | Done                                                   |
| FR-103 | M   | TipTap editor + sanitiser                                                    | unit `richtext.test`; e2e `admin.spec`                                               | Done                                                   |
| FR-104 | M   | Upload → WebP (sharp), alt text required to publish                          | unit `upload.test`, `image-processing.test`, `content-checks.test`; e2e `admin.spec` | Done                                                   |
| FR-105 | M   | Draft + signed 24 h preview                                                  | unit `signing.test`; e2e `content.spec`                                              | Done                                                   |
| FR-106 | M   | `lib/audit.ts`, audit log page, per-item history                             | e2e `admin.spec`                                                                     | Done                                                   |
| FR-107 | S   | Dashboard (`/admin`)                                                         | none                                                                                 | Done (untested)                                        |
| FR-108 | M   | Navigation & footer, homepage section order                                  | unit `ordering.test`; e2e `critical.spec`                                            | Done                                                   |
| FR-109 | M   | Meta title (60), description (160), OG image per page type                   | unit `form-schema.test`                                                              | Done                                                   |
| FR-110 | S   | Bulk publish/unpublish/archive with confirm                                  | e2e `content.spec` (bulk archive)                                                    | Done                                                   |

## Non-functional (BRD 10)

| Area                 | Evidence                                                                          | Status                                                                 |
| -------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 10.1 Performance     | `docs/PERFORMANCE_REPORT.md`: Lighthouse mobile 95 (home), 98, 97                 | Done locally, re-measure on host                                       |
| 10.2 Accessibility   | `docs/ACCESSIBILITY_REPORT.md`, `tests/e2e/a11y.spec.ts`                          | Done (manual screen-reader UAT pending)                                |
| 10.3 Responsiveness  | Screenshots 375/1280, mobile tests                                                | Partial: cross-browser testing (Safari, Firefox, Edge, mobile) pending |
| 10.4 SEO             | sitemap, robots, canonical, JSON-LD, 301 slug redirects (`tests/e2e/seo.spec.ts`) | Done                                                                   |
| 10.5 Security        | `docs/SECURITY_REVIEW.md`                                                         | Review pending (findings not yet fixed)                                |
| 10.6 Privacy         | Minimal fields, consent, restricted roles, hashed IPs                             | Partial: deletion tooling (SECURITY_REVIEW M6)                         |
| 10.8 Maintainability | TypeScript strict, ESLint, Prettier, 106 unit/integration + 55 e2e tests          | Done                                                                   |
| 10.9 Localisation    | `lib/format.ts` (en-IN, ₹, lakh/crore), content layer in DB                       | Done (English only)                                                    |

## Known gaps (Must items)

1. FR-100: optional 2FA not implemented.
2. FR-081: resume virus scanning not connected.
3. FR-053: registration numbers, 12A/80G, CSR-1 details not supplied by the organisation.
4. Organisation content still placeholder: leadership profiles, accreditations, legal text, stories/blog/press, campaigns.
