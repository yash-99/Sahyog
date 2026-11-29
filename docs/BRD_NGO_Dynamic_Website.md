# Business Requirements Document (BRD)
## Sahyog Vikash Foundation Website: Education, Health, Livelihood and Empowerment

| Field | Value |
|---|---|
| Organization | Sahyog Vikash Foundation, Halol |
| Project name | Sahyog Vikash Foundation Website |
| Version | 1.0 (Draft) |
| Phase in scope | Phase 1: dynamic website and content management. Hosting and domain are deferred to Phase 2. |
| Primary developer tool | Claude Code |
| Status | Draft for review |

---

## 1. Purpose

The organization needs a dynamic website that communicates its programs, shows its impact, drives volunteer, partner, and supporter sign-ups, and lets non-technical staff update content without a developer. The site must be trustworthy, because donors and partners evaluate NGOs on transparency and accountability.

## 2. Background

The organization works across several states, running programs in education, healthcare, livelihood, women's empowerment, and disaster response. It runs time-bound campaigns and depends on donor support, corporate partnerships, and volunteers. The current online presence needs to be replaced or extended with a site that the team can update independently.

## 3. Scope

### 3.1 In scope (Phase 1)
- Public website with a homepage, program pages, campaign pages, impact statistics, news and blog, media, and partner pages.
- A "Get Involved" section explaining ways to support the organization (volunteering, partnerships, CSR), with contact options.
- Forms for volunteers, corporate partners, school partnerships, careers, and general contact.
- Newsletter subscription.
- Admin panel (CMS) for managing all dynamic content.
- Role-based access for admins and editors.
- Basic SEO, accessibility, and performance.
- Legal pages: privacy policy and terms of use.

### 3.2 Out of scope (Phase 1)
- Production hosting, domain purchase, DNS, and SSL setup (Phase 2).
- Mobile apps.
- Online payments, donation collection, receipts, and refunds.
- Donor or supporter CRM beyond storing form submissions.
- Grant management and beneficiary management systems.
- Multi-language support beyond English and Hindi (Hindi is a Phase 2 candidate).

## 4. Stakeholders

| Stakeholder | Role | Key interest |
|---|---|---|
| Communications team | Editors | Publishing stories, campaigns, and news quickly |
| Fundraising team | Campaign owners | Campaign pages, supporter leads |
| Programme team | Content providers | Accurate program and impact data |
| Finance / compliance | Reviewers | Transparent reporting, policy pages |
| Leadership | Approvers | Brand, credibility, and impact visibility |
| Donors and volunteers | End users | Easy, trustworthy sign-up and contact |
| Development team | Builders | Maintainable code and clear content model |

## 5. Goals and Success Metrics

| Goal | Success metric (target to be confirmed) |
|---|---|
| Grow volunteer, partner, and supporter engagement | Monthly contact and partnership inquiries |
| Make content updates independent of developers | Editors publish a new story or campaign without developer help |
| Grow volunteer and partner inquiries | Monthly form submissions |
| Build donor trust | Privacy, terms, and annual report pages are easy to find; no broken links |
| Reach audiences through search | Indexed pages and organic traffic growth |
| Keep the site fast on low-bandwidth connections | Lighthouse performance score of 85 or higher on mobile |

## 6. Assumptions and Constraints

- The organization supplies all content, images, logos, and impact figures. No content is copied from other sites.
- Content language is English in Phase 1.
- The team will review all AI-generated code before it reaches production.
- Source code is kept in the organization's approved version control with a pull-request review process.

## 7. Functional Requirements

Priority: **M** = Must, **S** = Should, **C** = Could.

### 7.1 Public website: general

| ID | Requirement | Priority |
|---|---|---|
| FR-001 | Homepage with a hero banner carousel. Each slide has an image, headline, and link, all managed from the admin panel. | M |
| FR-002 | Homepage shows an impact counter (children reached, villages and slums, projects, states) that editors can update. | M |
| FR-003 | Global navigation with groups: About, Our Work, Campaigns, Get Involved, Media Centre, Resource Centre, Contact. Navigation is editable from the admin panel. | M |
| FR-004 | Global header shows a visible "Get Involved" button on every page. | M |
| FR-005 | Global footer with the organization name, office address (Halol), contact details, social links, quick links, and legal links. | M |
| FR-006 | Floating WhatsApp contact button, configurable on or off. | S |
| FR-007 | Site-wide search that returns pages, programs, news, and blog posts. | S |
| FR-008 | Accreditation and award section, managed as a list of items with logo, title, and description. | M |
| FR-009 | Partner logo wall, managed as a list with links, optionally grouped by category. | M |
| FR-010 | Sustainable Development Goals (SDG) icons section, managed from the admin panel. | S |
| FR-011 | Government schemes alignment section, managed as a list. | S |

### 7.2 Programme pages

| ID | Requirement | Priority |
|---|---|---|
| FR-020 | Programme pages for Education, Health, Livelihood, Women Empowerment, Disaster Response, and Empowering Grassroots. | M |
| FR-021 | Each programme page has a summary, hero image, body content, key statistics, related stories, and a call to action linking to Get Involved. | M |
| FR-022 | Programme pages can include sub-programmes (for example, "Child for Child" and "Siffcy" under Privileged Children). | S |
| FR-023 | Programme statistics are structured data that editors can update, so the figures appear consistently across the site. | M |

### 7.3 Campaigns

| ID | Requirement | Priority |
|---|---|---|
| FR-030 | Campaign pages with a title, short description, long story, image or video, and a linked programme. | M |
| FR-031 | Campaigns have a start date and end date. Expired campaigns are hidden from the homepage automatically and remain accessible through an archive. | M |
| FR-033 | Campaigns can be marked as featured to appear on the homepage. | M |

### 7.4 Impact, stories, and media

| ID | Requirement | Priority |
|---|---|---|
| FR-040 | Stories of Change section with articles, a featured image, a publish date, a category, and an optional video link. | M |
| FR-041 | Blog with listing, pagination, categories, tags, author, and reading time. | M |
| FR-042 | Press releases section with date, title, attachment (PDF), and short summary. | M |
| FR-043 | Media coverage section listing print and online articles with source, date, and external link. | M |
| FR-044 | Films and audio-visual library with embedded YouTube or Vimeo videos and thumbnails. | M |
| FR-045 | Annual report and newsletter archive with downloadable PDFs, grouped by year. | M |
| FR-046 | Events and workshops listing with date, venue, and registration link. | S |
| FR-047 | Milestones (Smilestones-type timeline) with year, title, and description. | S |

### 7.5 About and governance

| ID | Requirement | Priority |
|---|---|---|
| FR-050 | About Us page with the organization story and history. | M |
| FR-051 | Leadership, Advisors, and Our People pages, each showing a grid of profiles (photo, name, designation, short bio). | M |
| FR-052 | Reach and presence page with a list of states and districts, and optionally a map. | S |
| FR-053 | Good Governance page with registration details, audited financials, and policy documents, all downloadable. | M |
| FR-054 | Child Rights and civic-driven-change pages as editable long-form content. | S |

### 7.6 Forms and engagement

| ID | Requirement | Priority |
|---|---|---|
| FR-080 | Volunteer registration form (name, email, phone, city, area of interest, availability). | M |
| FR-081 | Internship application form with resume upload (PDF, max 5 MB). | M |
| FR-082 | Corporate partnership inquiry form (company, contact person, interest area, message). | M |
| FR-083 | School partnership form (school name, contact, number of students, programme interest). | M |
| FR-084 | Contact Us page with the office address (Sahyog Vikash Foundation, Halol), phone, email, and an embedded map. | M |
| FR-085 | Career listings page managed from the admin panel, with job title, location, description, and an apply action. | M |
| FR-086 | Newsletter subscription with a double opt-in confirmation email and an unsubscribe link in every email. | M |
| FR-087 | Each form sends an email notification to the relevant team inbox and stores the submission in the admin panel. | M |
| FR-088 | Spam protection on all forms using a CAPTCHA or honeypot field plus rate limiting. | M |

### 7.7 Legal and policy pages

| ID | Requirement | Priority |
|---|---|---|
| FR-090 | Privacy Policy page, editable from the admin panel, with a published-date stamp. | M |
| FR-092 | Terms and Conditions page, with copyright notice for site content. | M |
| FR-093 | Cookie consent banner on the first visit, with accept and manage options. | M |

### 7.8 Admin panel (CMS)

| ID | Requirement | Priority |
|---|---|---|
| FR-100 | Secure login for admin users with email and password, plus optional two-factor authentication. | M |
| FR-101 | Role-based access: Super Admin, Editor (content only), Fundraising (campaigns and supporter leads), Finance (reports, read-only), and Viewer. | M |
| FR-102 | Create, edit, publish, unpublish, schedule, and delete content for every content type listed in Section 8. | M |
| FR-103 | Rich text editor with headings, bold, italic, lists, links, and image insertion. | M |
| FR-104 | Image upload with automatic resizing and compression, and alt-text field required before publishing. | M |
| FR-105 | Draft and preview mode before publishing. | M |
| FR-106 | Audit log of who changed what and when, for all content changes. | M |
| FR-107 | Dashboard showing recent form submissions and published content counts. | S |
| FR-108 | Manage navigation menus, homepage sections order, and footer links. | M |
| FR-109 | Manage SEO fields per page: meta title, meta description, Open Graph image. | M |
| FR-110 | Bulk actions on lists (publish, unpublish, delete) with a confirmation step. | S |

## 8. Content Model (summary)

| Content type | Key fields |
|---|---|
| Page | title, slug, body (rich text), sections, SEO fields, status, published date |
| Programme | name, slug, summary, hero image, body, stats, sub-programmes, status |
| Campaign | title, slug, description, story, image or video, start/end date, featured flag, linked programme |
| Story | title, slug, category, image, body, author, published date, video URL |
| Blog post | title, slug, category, tags, author, cover image, body, reading time, status |
| Press release | title, date, summary, PDF attachment |
| Media coverage | title, source name, date, external URL |
| Video | title, date, provider, video ID, thumbnail |
| Document | title, year, category (annual report, newsletter, policy, financial), PDF file |
| Person | name, designation, group (leadership, advisor, staff), photo, bio, display order |
| Milestone | year, title, description |
| Partner / accreditation | name, logo, link, category, description |
| Statistic | label, value, unit, updated date |
| Job posting | title, location, type, description, status, closing date |
| Event | title, date, venue, description, registration link |
| Navigation item | label, URL or page reference, parent, order |
| Form submission | form type, fields (JSON), attachments, created date, status |
| Subscriber | email, status (pending, confirmed, unsubscribed), consent timestamp |
| User | name, email, role, last login, 2FA status |

## 9. Integrations

| Integration | Purpose | Requirement |
|---|---|---|
| Email service (for example SendGrid, Amazon SES, or Zoho Mail) | Form notifications and newsletter | Transactional and marketing emails with bounce handling |
| YouTube / Vimeo | Embedded videos | Embed only, no direct upload in Phase 1 |
| Google Analytics or equivalent | Traffic analytics | Respects cookie consent |
| Google Maps (optional) | Contact and reach pages | Static embed or API key stored as an environment variable |
| WhatsApp click-to-chat | Contact button | Link only |

## 10. Non-Functional Requirements

### 10.1 Performance
- Pages load in under 3 seconds on a 4G mobile connection.
- Images are served in modern formats (WebP or AVIF) with lazy loading.
- Mobile Lighthouse performance score of 85 or higher.

### 10.2 Accessibility
- Meets WCAG 2.1 Level AA for color contrast, keyboard navigation, focus states, and alt text.
- All forms have visible labels and error messages that screen readers can read.

### 10.3 Responsiveness
- Works on screen widths from 320 px (small phones) to large desktop displays.
- Tested on current Chrome, Edge, Safari, and Firefox, and on Android and iOS browsers.

### 10.4 SEO
- Server-rendered pages with clean URLs and per-page meta tags.
- XML sitemap and robots.txt generated automatically.
- Structured data (Organization, NGO, Article, Event) where applicable.

### 10.5 Security
- All traffic over HTTPS (enforced in Phase 2).
- Passwords hashed with a modern algorithm (bcrypt or argon2).
- CSRF protection on all state-changing requests.
- Input validation and output escaping on all user-supplied data.
- Secrets (API keys, database credentials, third-party service keys) stored only in environment variables, never in source code.
- Rate limiting on login and form endpoints.
- Dependency vulnerability scan before each release.

### 10.6 Privacy and data protection
- Collect only the personal data required for each form.
- Donor and volunteer data is accessible only to authorized roles.
- Data deletion request handled within 2 working days, consistent with the current privacy policy.
- Compliance with applicable Indian data protection requirements (including the Digital Personal Data Protection Act, 2023), to be confirmed by legal counsel.

### 10.7 Reliability and backup
- Daily automated database backups with 30-day retention (implemented in Phase 2).
- Target uptime of 99.5 percent.

### 10.8 Maintainability
- Code written in TypeScript with linting and formatting configured.
- Automated tests for critical flows: forms, login, and content publishing.
- README with setup, environment variables, and deployment steps.

### 10.9 Localization
- Phase 1: English only, with text kept in a single content layer so Hindi can be added later.
- Indian number and currency formatting (₹, lakh and crore notation where used).

## 11. Recommended Technical Approach

This is a suggested baseline for the development team. Final choices are confirmed during technical design.

| Layer | Recommendation | Reason |
|---|---|---|
| Framework | Next.js (React) with TypeScript | Server rendering for SEO, one codebase for pages and API routes |
| Styling | Tailwind CSS | Fast, consistent styling |
| Database | PostgreSQL | Reliable, well supported |
| ORM | Prisma | Type-safe schema and migrations |
| Admin and auth | NextAuth or Auth.js with role checks, plus a custom admin UI | Keeps control over roles and audit logs |
| Rich text | TipTap or a similar editor | Structured content output |
| File storage | S3-compatible storage (for example AWS S3 or Cloudflare R2) | Images and PDFs |
| Email | Amazon SES, SendGrid, or equivalent | Transactional email |
| Testing | Vitest for unit tests, Playwright for end-to-end tests | Covers form and login flows |
| Local development | Docker Compose for PostgreSQL | Consistent environment |

An alternative is WordPress with a custom theme and plugins. That option fits if editors already know WordPress well, but it needs a separate plan for security patching and plugin maintenance.

## 12. Delivery Phases

| Phase | Deliverables | Exit criteria |
|---|---|---|
| 0. Setup | Repository, coding standards, environment setup, database running locally | Project runs locally with a seeded database |
| 1. Public site foundation | Layout, navigation, homepage, footer, reusable page templates | Homepage and sample pages match approved designs |
| 2. Content model and admin | Database schema, admin login, roles, CRUD for all content types | Editor can create and publish a story end to end |
| 3. Programmes and campaigns | Programme pages, campaign pages with dates and featured logic | Campaigns appear and expire automatically |
| 4. Forms and newsletter | All forms, notifications, double opt-in, spam protection | Each form stores data and sends an alert email |
| 5. Media, blog, and documents | Blog, stories, press, media, videos, document library | All listing and detail pages work with pagination |
| 6. SEO, accessibility, performance | Metadata, sitemap, structured data, audit fixes | Lighthouse and accessibility targets met |
| 7. QA and handover | Test coverage for critical flows, documentation, UAT with the organization | UAT sign-off by the organization |
| 8. Phase 2 (later) | Hosting, domain, SSL, backups, production deployment | Live site with monitoring |

## 13. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Content not ready from the organization | Delays in launch | Use placeholder content and set a content deadline in the plan |
| AI-generated code contains defects or insecure patterns | Security or quality issues | Human code review on every pull request; automated tests and security scanning |
| Scope creep (for example, a donor CRM) | Missed timeline | Keep a change log; Phase 2 requests go into a backlog |
| Data privacy non-compliance | Legal and reputational risk | Legal review of privacy policy and data handling before launch |

## 14. Open Questions

1. Who are the content owners for each section, and who approves publishing?
2. Are Hindi and other regional languages needed in Phase 1?
3. What is the expected monthly traffic and form submission volume?
4. Is there an existing brand guide (logo, colors, fonts)?
5. Which email service should send form notifications and newsletters?
6. Is there an existing content inventory that should be migrated?

## 15. Acceptance Criteria (summary)

The Phase 1 release is accepted when all of the following are true:

- Every Must (M) requirement in Section 7 is implemented and tested.
- An editor can create, schedule, and publish a story, campaign, and programme page without developer help.
- All forms store submissions and send notification emails.
- Admin roles restrict access as defined in FR-101.
- The privacy and terms pages are published and linked.
- Lighthouse mobile performance is 85 or higher, and no critical accessibility issues remain.
- The code is reviewed through the approved pull-request process, with no secrets in the repository.
- The organization signs off in user acceptance testing.

## 16. Approval

| Role | Name | Signature | Date |
|---|---|---|---|
| Project sponsor | | | |
| Product owner | | | |
| Finance / compliance reviewer | | | |
| Technical lead | | | |
