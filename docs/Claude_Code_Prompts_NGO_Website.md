# Claude Code Prompt Pack: Sahyog Vikash Foundation Website (Phase 1)

Use these prompts in order. Each prompt builds on the previous one. Before each prompt, check the output, run the app, and fix issues before moving on. Reference the BRD (`BRD_NGO_Dynamic_Website.md`) by requirement ID so Claude Code can trace its work.

## How to use this pack

1. Put the BRD file in the root of your project folder, for example `docs/BRD.md`.
2. Start Claude Code in that folder: `claude`
3. For larger prompts, ask Claude Code to plan first. Press Shift+Tab to switch to plan mode if your version supports it, or add "Show me the plan and wait for my approval before writing code" to the prompt.
4. Just create locally and do not commit and push code anywhere.**
5. Never paste real API keys, database passwords, or donor data into prompts. Use placeholder values and `.env` files.

---

## Standing rules (paste into `CLAUDE.md` at the project root)

Create a `CLAUDE.md` file with these rules, so Claude Code follows them in every session:

```
# Project rules

- Stack: Next.js (App Router), TypeScript (strict mode), Tailwind CSS, PostgreSQL, Prisma, Auth.js.
- Requirements source: docs/BRD.md. Reference requirement IDs (for example FR-060) in commit messages and code comments where relevant.
- Never hardcode secrets. All keys come from environment variables. Maintain `.env.example` with placeholder values only. Never commit `.env`.
- Validate all user input with Zod on the server, and escape output.
- Every form and state-changing endpoint needs CSRF protection and rate limiting.
- Write tests for every critical flow: forms, login, and content publishing.
- Keep components small and reusable. Put shared UI in `components/ui`.
- Use Indian number formatting for currency (₹ with lakh/crore grouping where relevant).
- Do not copy content or branding from any external website. Use placeholder text and images.
- Before finishing a task, run lint, type-check, and tests, and fix any failures.
- Summarize what changed and list any open questions at the end of each task.
```

---

## Phase 0: Project setup

### Prompt 0.1: Scaffold the project

```
Read docs/BRD.md, sections 10 and 11. Create a new Next.js project with the App Router, TypeScript in strict mode, Tailwind CSS, ESLint, and Prettier. Use the project name "sahyog-vikash-foundation-website".

Then:
1. Set up Docker Compose with a PostgreSQL 16 service and a named volume. Expose port 5432 locally.
2. Install Prisma and Zod. Create a placeholder Prisma schema with a datasource pointing to DATABASE_URL.
3. Create `.env.example` with DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, and placeholder entries for the email service and third-party keys. Leave values empty or use obvious placeholders.
4. Add `.gitignore` entries for .env, node_modules, and build output.
5. Add npm scripts: dev, build, lint, typecheck, test, db:migrate, db:seed.
6. Update README.md with setup steps for a new developer.

Show me the file tree and the README when done. Do not install anything I haven't listed above.
```

**Check:** `npm run dev` starts, `docker compose up -d` starts PostgreSQL, and `npm run lint` passes.

### Prompt 0.2: Testing and code quality tooling

```
Add Vitest for unit tests and Playwright for end-to-end tests. Configure both with npm scripts: test (Vitest), test:e2e (Playwright). Add one sample unit test and one sample e2e test that loads the homepage and expects a 200 response. Add a GitHub Actions workflow (`.github/workflows/ci.yml`) that runs lint, typecheck, and unit tests on pull requests. Do not add deployment steps.
```

**Check:** Both test commands pass locally.

---

## Phase 1: Public site foundation

### Prompt 1.1: Design tokens and layout shell

```
Implement the global layout based on BRD requirements FR-003, FR-004, FR-005.

1. Define design tokens in Tailwind config: a primary color (use a placeholder teal, #0F766E), a secondary accent (placeholder amber, #F59E0B), neutral grays, and font families (use system fonts for now, with a single variable for swapping later).
2. Create a Header component with a logo placeholder, main navigation (About, Our Work, Campaigns, Get Involved, Media Centre, Resource Centre, Contact Us), and a persistent "Get Involved" button.
3. Make the header responsive: on mobile, collapse navigation into a hamburger menu that is fully keyboard accessible (Escape closes it, focus is trapped while open).
4. Create a Footer component showing the organization name "Sahyog Vikash Foundation", the office address in Halol, contact details, quick links, social links, and legal links (Privacy Policy, Terms). Store the organization name, address, phone, and email in `content/organization.ts` so they change in one place. Use a placeholder for the full postal address, PIN code, phone, and email until the organization confirms them.
5. Navigation data should come from a single config file for now. We will move it to the database in Phase 2.

Meet WCAG 2.1 AA for focus states and color contrast. Show me screenshots at 375px and 1280px widths if you can, or describe the layout at both sizes.
```

**Check:** The header and footer render at 375 px and 1280 px. The menu works with keyboard only.

### Prompt 1.2: Homepage sections

```
Build the homepage based on BRD FR-001, FR-002, FR-008, FR-009, FR-010, FR-011.

Sections in this order:
1. Hero carousel with 4 slides. Each slide has an image, headline, subtext, and a button. Autoplay pauses on hover and focus, and has previous/next and pause controls. Use placeholder data from a `content/homepage.ts` file.
2. Impact counter with four stats: children reached, villages and slums, projects, and states. Animate counting up once when visible. Respect prefers-reduced-motion.
3. Programme cards for Education, Health, Livelihood, Women Empowerment, Disaster Response, and Empowering Grassroots. Each card links to its page.
4. Accreditations and awards section. Use a card grid with logo, title, and short description.
5. Partner logo wall with a grid layout and an optional auto-scrolling strip on desktop. Use placeholder logos.
6. SDG icons row with alt text.
7. Government schemes alignment section as a simple list.

Keep all data in typed TypeScript objects in `content/`. Do not hardcode text inside components. Use next/image with placeholder images in `public/placeholders/`.
```

**Check:** The homepage renders with no console errors. Content changes only require editing the `content/` files.

### Prompt 1.3: Reusable page templates

```
Create three reusable page templates:
1. `StandardPage`: title, hero image, rich body content, and optional sidebar.
2. `ProgrammePage`: summary, hero, body, key statistics, related stories, and a call to action linking to Get Involved (BRD FR-020, FR-021).
3. `CampaignPage`: title, story, image or video, dates, and a call to action linking to Get Involved (BRD FR-030).

Each template takes typed props. Add placeholder pages for About, Education, Health, and one campaign so I can see each template. Include page-level metadata generation for each page.
```

**Check:** All four sample pages render. Metadata shows in the page source.

---

## Phase 2: Data model and admin panel

### Prompt 2.1: Database schema

```
Based on BRD section 8 (Content Model) and section 7.8, design the Prisma schema. Include models for: Page, Programme, Campaign, Story, BlogPost, PressRelease, MediaCoverage, Video, Document, Person, Milestone, Partner, Accreditation, Statistic, JobPosting, Event, NavigationItem, FormSubmission, Subscriber, User, Role (enum), and AuditLog.

Requirements:
- Every public content model has status (DRAFT, SCHEDULED, PUBLISHED, ARCHIVED), createdAt, updatedAt, and a unique slug where applicable.
- Use proper relations (for example, a Campaign links to a Programme; a Programme has many SubProgrammes).
- Add indexes on slug, status, and publishedAt.

Create the migration, a seed script with realistic placeholder content (clearly marked as placeholder), and show me the schema diagram or a summary of relations before running the migration.
```

**Check:** `npm run db:migrate` and `npm run db:seed` both succeed. Prisma Studio shows the seeded data.

### Prompt 2.2: Authentication and roles

```
Implement admin authentication based on BRD FR-100 and FR-101.

1. Use Auth.js with the credentials provider (email and password). Hash passwords with argon2 or bcrypt.
2. Add role-based access control with these roles: SUPER_ADMIN, EDITOR, FUNDRAISING, FINANCE, VIEWER. Create a helper `can(user, action, resource)` and unit test it for each role.
3. Protect all `/admin` routes with middleware. Unauthenticated users go to /admin/login.
4. Add login rate limiting (5 attempts per 15 minutes per IP and email).
5. Do not implement two-factor authentication in this step. Add a TODO comment referencing FR-100 and create a GitHub issue draft in `docs/todo-2fa.md`.
6. Write tests for login success, login failure, rate limit trigger, and role access checks.

Flag any security decision that a human should review, especially session handling and password policy.
```

**Check:** A viewer cannot open the campaigns editor. Rate limiting triggers after 5 failed attempts.

### Prompt 2.3: Admin layout and generic content CRUD

```
Build the admin panel shell and a reusable CRUD framework.

1. Admin layout with a sidebar listing content sections, filtered by the logged-in user's role.
2. Generic list view for any content type with columns, search, status filter, pagination (20 per page), and bulk publish/unpublish with a confirmation dialog (BRD FR-110).
3. Generic create/edit form driven by a schema definition per content type. Support text, textarea, rich text, slug (auto-generated from title, editable), image upload, date, select, and boolean fields.
4. Save as draft, preview, publish, and schedule actions (BRD FR-102, FR-105).
5. Audit log entry for every create, update, publish, and delete, showing user, timestamp, and changed fields (BRD FR-106).
6. Delete uses soft delete (status ARCHIVED) plus a permanent delete available only to SUPER_ADMIN with a typed confirmation.

Do not write one-off forms for each content type yet. Drive them from the schema definitions. Show me the schema definition for Story as an example.
```

**Check:** Create a story as an editor, save as draft, publish it, and confirm the audit log entry.

### Prompt 2.4: Rich text and image handling

```
Add rich text and image handling based on BRD FR-103 and FR-104.

1. Integrate TipTap with a toolbar for headings (H2, H3), bold, italic, bulleted and numbered lists, links, and image insertion. Store content as JSON and render to safe HTML on the public site (sanitize with DOMPurify or equivalent).
2. Image upload to S3-compatible storage. Use a local MinIO container in Docker Compose for development. Add MinIO to docker-compose.yml.
3. Resize and convert uploads to WebP on the server with sharp. Limit upload size to 5 MB and allowed types to jpg, png, webp.
4. Require alt text before an image can be published. Block publish with a clear message if alt text is missing.
5. Add tests for the alt-text publish block and for rejecting oversized or disallowed file types.

Flag any risk in accepting user-uploaded HTML, and explain how the sanitizer handles it.
```

**Check:** Upload a PNG, confirm it is converted to WebP, and confirm publishing is blocked without alt text.

### Prompt 2.5: Navigation, homepage, and SEO management

```
Implement BRD FR-108 and FR-109.

1. Admin screen to manage the main navigation: add, rename, reorder, nest one level, and link to a page or external URL.
2. Admin screen to manage homepage section order and toggle sections on or off.
3. Admin screen to manage footer links and social links.
4. For every page type, SEO fields in the editor: meta title (max 60 characters), meta description (max 160 characters), and Open Graph image. Show a character counter.
5. Update the public site to read navigation, homepage sections, and footer from the database. Keep the Phase 1 config files as seed data.

Write tests for navigation ordering and for the SEO field length validation.
```

**Check:** Reorder a nav item in admin and confirm the public header changes after refresh.

---

## Phase 3: Programmes, campaigns, and impact

### Prompt 3.1: Programme pages from the database

```
Connect the programme pages to the database (BRD FR-020 to FR-023).

1. Programme list and detail pages use the Programme model. Detail page URL: /our-work/[slug].
2. Show sub-programmes on the parent page (FR-022).
3. Programme statistics come from the Statistic model via a relation, so the same figure appears on the homepage and programme pages (FR-023).
4. Related stories: show up to 3 published stories with the same category.
5. Add a call to action linking to the Get Involved page.
6. Only PUBLISHED programmes appear publicly. Previews for DRAFT content are available to logged-in editors only through a signed preview link that expires after 24 hours.

Add tests for the status visibility rules and the preview link expiry.
```

**Check:** Draft programmes return 404 publicly. The signed preview works and expires.

### Prompt 3.2: Campaign lifecycle

```
Implement campaigns based on BRD FR-030 to FR-033.

1. Campaign model fields are in place. Build the public campaign page using the CampaignPage template.
2. Scheduling: a campaign shows only between start and end dates. Before the start date it is hidden. After the end date it moves to an archive page at /campaigns/archive.
3. A daily scheduled job (use a cron route handler or a simple script run by the host later) updates statuses. Do not rely on server time-of-day checks alone. Include the time zone as Asia/Kolkata in config.
4. Featured campaigns appear on the homepage. Only two campaigns can be featured at one time. Enforce this with validation and an error message.

Write tests for date boundaries and the two-featured limit.
```

**Check:** Set a campaign's end date to yesterday and confirm it moves to the archive. Try to feature a third campaign and confirm it is blocked.

### Prompt 3.3: Impact statistics

```
Implement the impact counter (BRD FR-002) and programme statistics (FR-023) so both read from the Statistic model. Include an "updated on" date shown on the public site. Editors can change values only in the admin panel. Write a short README note explaining how to update impact figures for the annual report cycle.
```

**Check:** Changing a statistic in admin updates the homepage and the relevant programme page.

---

## Phase 4: Forms and newsletter

### Prompt 4.1: Generic form engine

```
Build a reusable form engine for these forms: volunteer registration (FR-080), internship application with resume upload (FR-081), corporate partnership inquiry (FR-082), school partnership (FR-083), and contact us (FR-084).

1. Define each form as a Zod schema plus a field config in `forms/`. Do not hardcode fields in the UI components.
2. Resume upload: PDF only, maximum 5 MB, stored in private storage (not publicly accessible). Virus scanning hook is a TODO with a comment; do not invent a scanner.
3. Every submission is stored in FormSubmission with form type, fields as JSON, attachment reference, and status NEW.
4. Spam protection (FR-088): honeypot field, minimum submit time check, and rate limiting per IP. Add a CAPTCHA integration point as a TODO and explain the choice in the code comment.
5. Accessible error messages linked to fields with aria-describedby.

Write tests for each schema's required and invalid inputs, the honeypot, and the rate limit.
```

**Check:** Each form stores a submission. The honeypot rejects a bot-filled field.

### Prompt 4.2: Notifications and admin review

```
Implement BRD FR-087 and the admin submission view.

1. On submission, send an email notification to the team inbox configured per form type. Team inbox addresses come from environment variables.
2. Admin view for form submissions: filter by type and status, view details, change status (NEW, IN_REVIEW, CLOSED), and add an internal note.
3. Attachments download through a signed, short-lived URL, accessible only to EDITOR and above.
4. Do not include personal data in the email subject line. Put only the form type and a submission ID in the subject.

Write tests for notification routing per form type and for the signed URL expiry.
```

**Check:** Submitting the volunteer form sends an email to the correct inbox. The subject contains no personal data.

### Prompt 4.3: Careers and events

```
Implement careers (FR-085) and events (FR-046).

1. Careers: public listing of PUBLISHED job postings with title, location, type, and closing date. Expired postings are hidden automatically. Apply action opens the internship or general application form with the job pre-selected.
2. Events: listing and detail pages with date, venue, description, and a registration link that opens in a new tab with rel="noopener noreferrer".
3. Both use the same status and scheduling rules as campaigns.

Write tests for expired job postings being hidden and for external link attributes.
```

**Check:** An expired job posting disappears from the public list.

### Prompt 4.4: Newsletter with double opt-in

```
Implement the newsletter subscription (BRD FR-086) with double opt-in.

1. Subscribe form in the footer and on the newsletter page. Collect email and consent checkbox text reviewed by the organization (use placeholder text and flag it).
2. On submit, store Subscriber with status PENDING and send a confirmation email with a signed link that expires in 48 hours.
3. Confirmation link sets status to CONFIRMED and records the consent timestamp.
4. Every email includes an unsubscribe link using a signed token. Unsubscribing sets status to UNSUBSCRIBED immediately.
5. Do not send any marketing email to PENDING or UNSUBSCRIBED subscribers. Add a test for that rule.

Write tests for the full opt-in path, expired confirmation link, and unsubscribe behavior.
```

**Check:** A new subscriber receives a confirmation email, confirms, and can unsubscribe.

---

## Phase 5: Content sections (media, blog, documents)

### Prompt 5.1: Stories, blog, and press

```
Implement listing and detail pages for Stories of Change (FR-040), Blog (FR-041), and Press Releases (FR-042).

1. Each listing page has pagination (12 per page), category filter, and sorting by publish date descending.
2. Detail pages show the featured image, author, publish date, category, reading time for the blog, and a share row (plain links, no tracking scripts).
3. Blog posts support tags.
4. Press releases show the title, date, summary, and a PDF download link through a public storage path for PUBLISHED documents only.
5. Use the same status rules as campaigns.

Write tests for pagination boundaries and for category filtering.
```

**Check:** Pagination works at boundaries. A DRAFT post returns 404 publicly.

### Prompt 5.2: Media coverage, videos, and document library

```
Implement FR-043, FR-044, FR-045.

1. Media coverage listing grouped by year, with source name, date, and an external link opening in a new tab with rel="noopener noreferrer".
2. Videos library with a responsive embed for YouTube and Vimeo. Only embed from allowlisted domains. Lazy-load the iframe. Show a placeholder thumbnail until the user clicks play.
3. Document library grouped by year and category (annual report, newsletter, policy, financial). Each document shows its file size and format.

Flag any privacy concern with third-party video embeds, and note it for the cookie consent banner.
```

**Check:** Video iframes do not load until the user clicks play.

### Prompt 5.3: About, leadership, governance, and milestones

```
Implement FR-050 to FR-054.

1. About Us page with the organization story as editable long-form content.
2. Leadership, Advisors, and Our People pages, each a grid of Person records grouped by type and sorted by displayOrder. Profile photos are optional with a default avatar.
3. Reach and presence page listing states and districts, with an optional map embed controlled by a feature flag.
4. Good Governance page with downloadable policy and financial documents.
5. Milestones timeline sorted by year, with the most recent first.

Write a test that confirms the display order is respected.
```

**Check:** Changing a person's display order in admin changes their position on the page.

---

## Phase 6: Legal pages, cookies, and privacy

### Prompt 6.1: Legal pages and cookie consent

```
Implement FR-090, FR-091, FR-092, FR-093.

1. Privacy Policy and Terms and Conditions as editable pages in the admin panel, each with a last-updated date. Use the placeholder text from the BRD and mark it clearly as placeholder pending legal review.
2. Cookie consent banner on first visit with Accept all, Reject non-essential, and Manage options. Store the choice in a first-party cookie with a 12-month expiry. Analytics and third-party embeds load only after consent.
3. Link the banner's "Manage" option to a page that explains each cookie category.
4. Do not invent legal wording. Add a TODO comment with the text "Legal review required" next to each placeholder.

Write tests for consent behavior: no analytics loaded before consent, analytics loaded after Accept.
```

**Check:** Before consent, the browser network tab shows no analytics requests.

---

## Phase 7: SEO, accessibility, and performance

### Prompt 7.1: SEO

```
Implement BRD section 10.4.

1. Generate sitemap.xml and robots.txt dynamically from PUBLISHED content. Exclude admin and preview routes.
2. Add JSON-LD structured data: Organization or NGO on the homepage, Article on stories and blog posts, Event on events, and JobPosting on careers. Validate the output against Google's rich result rules in your explanation.
3. Canonical URLs on all pages. Add noindex to preview and status pages.
4. Clean slugs with automatic redirects if a slug changes (store the old slug and redirect with a 301).

Write tests for the sitemap contents and for the 301 redirect on slug change.
```

**Check:** `/sitemap.xml` lists only published public pages. A changed slug redirects.

### Prompt 7.2: Accessibility audit and fixes

```
Run an accessibility review of the public site against WCAG 2.1 AA (BRD 10.2). Check: color contrast, keyboard navigation, focus order, skip link, form labels and errors, alt text enforcement, heading hierarchy, and motion preferences for the carousel and counter.

Fix any issues you find, and add Playwright tests with axe-core for the homepage, one programme page, the contact page, and one form page. Report the list of issues found and fixed.
```

**Check:** Axe reports no critical or serious violations on the four tested pages.

### Prompt 7.3: Performance

```
Improve performance to meet BRD 10.1.

1. Audit image sizes and formats. Confirm next/image is used everywhere with correct sizes attributes.
2. Lazy-load below-the-fold sections and third-party scripts.
3. Check for unnecessary client components. Move data-only components to server components.
4. Add caching headers for static assets and appropriate revalidation for content pages.
5. Report the before and after numbers for the homepage: JavaScript bundle size, Largest Contentful Paint estimate, and any remaining issues.

Do not add any new dependencies without listing them and explaining why.
```

**Check:** Homepage JavaScript is reduced from the first build, and the report lists remaining issues.

---

## Phase 8: QA, security review, and handover

### Prompt 8.1: Critical-flow test coverage

```
Review test coverage for the critical flows in BRD section 15: form submission, newsletter opt-in, admin login and roles, and content publish and schedule. Identify any gaps and write the missing Playwright tests.

List each test and the requirement IDs it covers in a table at the end.
```

**Check:** Every Must requirement in BRD section 7 has at least one test, or is listed as a known gap.

### Prompt 8.2: Security review before release

```
Perform a security review of this codebase. Check for:
- Hardcoded secrets or keys in the repository, including in git history if possible.
- Missing authorization checks on any admin route or API route.
- SQL injection risks (Prisma raw queries), XSS risks in rich text rendering, and unsafe file uploads.
- Missing CSRF protection or rate limiting.
- Logging of personal data (name, email, phone, enquiry details).
- Dependency vulnerabilities (run npm audit and report results).

Report findings grouped by severity (critical, high, medium, low). Do not fix anything yet. I will review the report first.
```

**Check:** Review the report with your security team before fixing. Anything touching authentication, authorization, or encryption needs human sign-off.

### Prompt 8.3: Handover documentation

```
Create handover documentation:
1. `docs/ADMIN_GUIDE.md`: how editors create, publish, schedule, and archive each content type, with screenshots placeholders.
2. `docs/DEVELOPER_GUIDE.md`: architecture overview, folder structure, how to add a new content type, how to add a new form, environment variables, and how to run tests.
3. `docs/OPERATIONS.md`: scheduled jobs, backup expectations (for Phase 2), and the process for rotating secrets.
4. `docs/REQUIREMENTS_TRACE.md`: a table mapping each BRD requirement ID to the file or feature that implements it, and its status (done, partial, not started).

Keep each document concise and accurate to the code. Verify each claim against the code before writing it.
```

**Check:** The requirements trace table has an entry for every Must requirement.

---

## Phase 9 (later): Hosting and domain

Do this after Phase 8 and after UAT. Hosting and domain choices are deferred until you're ready.

```
Plan the Phase 2 deployment based on BRD section 12, item 8. Do not write deployment configuration yet. First, list the questions I need to answer about hosting region (India data residency), budget, domain registrar, SSL, backup retention, and who operates the production environment. Then propose two hosting options with trade-offs.
```

---

## Tips for working with Claude Code on this project

- **One prompt, one review.** Read the diff before accepting it. Run the app and tests after each prompt.
- **Keep the BRD current.** If you change scope, update `docs/BRD.md` first, then ask Claude Code to implement the change.
- **Use `/clear` between phases** to keep context focused, and reload `CLAUDE.md` if needed.
- **Ask for a plan on large tasks.** Approve the plan before code is written.
- **Flag security-sensitive changes** for human review: authentication, authorization, encryption, and personal data.
- **Record decisions.** When Claude Code or you choose between options, note the decision in `docs/DECISIONS.md`.
