# Accessibility review (WCAG 2.1 AA, BRD 10.2, Prompt 7.2)

**Method:** axe-core (`@axe-core/playwright`, tags wcag2a/wcag2aa/wcag21a/wcag21aa plus best-practice) across 34 public pages,
Lighthouse accessibility audits (mobile), keyboard-only Playwright tests, and visual checks at 375 px and 1280 px.

**Automated tests:** `tests/e2e/a11y.spec.ts` fails on any serious or critical axe violation on the homepage, a programme page,
the contact page, a form page, a story page and the admin login. `tests/e2e/navigation.spec.ts` covers keyboard use.

## Checks

| Area                       | Result                                                                                                                                                                                  |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colour contrast            | Tokens chosen for AA (white on `primary-700` 6.2:1; ink on `accent-400` ~10:1). SDG tiles compute text colour per background (`lib/color.ts`).                                          |
| Keyboard navigation        | All menus, dropdowns, carousel controls, dialogs and forms work with the keyboard. The mobile menu traps focus, closes on Escape and returns focus to the toggle.                       |
| Focus order and visibility | Logical DOM order; a 3 px amber `:focus-visible` outline everywhere.                                                                                                                    |
| Skip link                  | "Skip to main content" is the first focusable element (public site and admin).                                                                                                          |
| Form labels and errors     | Every field has a visible label. Errors are linked with `aria-describedby` and `aria-invalid`, an error summary links to each field, and focus moves to the summary or success message. |
| Alt text                   | Publishing is blocked when an image lacks alt text (FR-104). Decorative images use `alt=""`.                                                                                            |
| Heading hierarchy          | One `h1` per page. Sections use `h2`, cards use `h3` (or `h2` when there's no section heading).                                                                                         |
| Motion                     | The carousel doesn't autoplay with `prefers-reduced-motion` and can be paused. The impact counter shows final values. The partner marquee is replaced by a static grid.                 |
| Video and maps             | Click-to-play, with an accessible name that says which third party loads.                                                                                                               |

## Issues found and fixed

| #   | Issue                                                                                    | Severity            | Fix                                                                                                   |
| --- | ---------------------------------------------------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------- |
| 1   | Header overflowed at 375 px and pushed the menu button off-screen                        | Serious (usability) | Smaller logo text on mobile; CTA and menu always visible (`components/layout/Header.tsx`, `Logo.tsx`) |
| 2   | Desktop nav labels wrapped onto two lines at 1280 px                                     | Minor               | `whitespace-nowrap`, tighter padding                                                                  |
| 3   | Partner marquee hid some logos when motion was reduced                                   | Moderate            | Static grid shown under `prefers-reduced-motion`                                                      |
| 4   | SDG number tiles: white text on light SDG colours failed contrast (axe `color-contrast`) | Serious             | `readableTextOn()` picks dark or white per tile                                                       |
| 5   | `/our-work`: card headings jumped from `h1` to `h3` (axe `heading-order`)                | Moderate            | Cards use `h2` when there is no section heading                                                       |
| 6   | `/newsletter`: two forms with the same accessible name (axe `landmark-unique`)           | Moderate            | Footer form labelled "Footer newsletter sign-up"                                                      |
| 7   | Carousel slide-picker dots were 12 px touch targets (Lighthouse `target-size`)           | Minor               | 24 px hit area with the same visual dot                                                               |

### Mobile review (320 px and 375 px, all 33 public pages)

| #   | Issue                                                                                                                                         | Severity | Fix                                                                                                               |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| 8   | Mobile menu panel was clipped to the header's height: the sticky header's `backdrop-filter` became the containing block for `position: fixed` | Serious  | Panel rendered into `<body>` with a React portal (`MobileNav.tsx`); e2e now asserts the panel covers the viewport |
| 9   | `/search` input and button overflowed horizontally at 320 px                                                                                  | Moderate | `min-w-0` on the input, smaller padding on small screens                                                          |
| 10  | Breadcrumb links were 20 px tall touch targets                                                                                                | Minor    | Taller hit area (`py-1.5`)                                                                                        |
| 11  | Footer newsletter consent and cookie-settings checkboxes were 13 to 16 px                                                                     | Minor    | 24 px checkboxes (all form checkboxes)                                                                            |

After the fixes: no horizontal overflow, no touch targets under 24 px (except the visually hidden skip link) and no text
under 12 px on any public page at 320 px or 375 px.

## Result

No axe violations of any impact on the 34 public pages after the fixes. Lighthouse accessibility scores 100 on the
programme and contact pages. The homepage reached 100 after fix #7 (it was 97 before).

## Not covered by automation (manual follow-up for UAT)

- Screen-reader walkthroughs (NVDA + Firefox, VoiceOver + Safari/iOS, TalkBack + Chrome/Android).
- Content written by editors: plain language, meaningful link text, and alt text quality.
- 200% and 400% zoom / reflow checks on every template.
