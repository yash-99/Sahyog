# Developer guide

## Architecture

- **Next.js 16 App Router** (TypeScript strict, Tailwind 4). Server Components by default; client components only for interactive
  UI. Cache Components disabled (D-002). Public pages use ISR (`revalidate = 60`, set in `app/(site)/layout.tsx`) and are
  revalidated on every admin change (`revalidatePath("/", "layout")`). Form pages render per request.
- **PostgreSQL + Prisma 7** (`prisma/schema.prisma`, client generated to `lib/generated/prisma`, adapter `@prisma/adapter-pg`).
- **Auth.js v5** credentials provider, JWT session (8 h). Authorization re-reads the user from the database on every admin
  request (`lib/session.ts`) and checks `can()` from `lib/rbac.ts`.
- **Storage:** S3 API (local SeaweedFS, D-004). Public images are streamed through `/media/*`; private PDFs are served by
  permission-checked routes. Nothing in the bucket is public.
- **Email:** SMTP via nodemailer (local Mailpit).
- **Proxy** (`proxy.ts`, Next 16's middleware): optimistic `/admin` redirect, 301 slug redirects, noindex headers.

## Folder structure

```
app/(site)/          public pages (layout = header, footer, consent banner)
app/admin/           login + (panel) admin pages and server actions
app/api/             auth, uploads, assets, signed downloads, newsletter links, cron
admin/               schema-driven CRUD: resources.ts (definitions), actions.ts, form-schema.ts, hooks.ts, load.ts
components/          ui/ (shared primitives), layout/, home/, templates/, admin/, forms/, consent/, newsletter/
content/             typed organisation content from docs/ShayogDetails.pdf, used as seed data
forms/               public form definitions, Zod schemas, spam checks, submit action
lib/                 db, auth, rbac, session, signing, rate-limit, storage, email, richtext, scheduling, seo, data/*
prisma/              schema, migrations, seed
tests/               unit/, integration/ (shayog_test DB), e2e/ (Playwright)
docs/                BRD, prompt pack, decisions, reports, guides
```

## Local setup

See `README.md`. In short: `npm install && npm run setup:local && docker compose up -d && npm run setup:storage &&
npm run db:migrate && npm run db:seed && npm run dev`.

## Environment variables

All listed in `.env.example` (placeholders only). Key ones: `DATABASE_URL`, `TEST_DATABASE_URL`, `AUTH_SECRET`,
`SIGNING_SECRET` (preview, newsletter and download tokens), `CRON_SECRET`, `S3_*`, `SMTP_*`, `EMAIL_FROM`, `FORM_INBOX_*`,
`SEED_*` (local dev users), `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GA_ID` (empty = no analytics). Never commit `.env`.

## How to add a new content type

1. Add the model to `prisma/schema.prisma` with `status ContentStatus @default(DRAFT)`, `publishedAt DateTime?`, timestamps, and
   `slug String @unique` if it has its own URL. Run `npm run db:migrate`.
2. Add a `ResourceDef` to `admin/resources.ts`: fields, list columns, search fields, `rbac` resource, `publicPath`. The admin list,
   form, validation, publish/schedule, audit log and sidebar entry are generated from this.
3. If it needs special rules (date checks, limits), add a hook in `admin/hooks.ts`.
4. Add a data function in `lib/data/` that filters with `visibleWhere()` from `lib/scheduling.ts`, and a public page under
   `app/(site)/`. Add the URL to `lib/sitemap.ts` / `app/sitemap.ts` if it should be indexed.
5. If it can be scheduled, add the model name to `SCHEDULABLE` in `lib/cron.ts`.
6. Write tests: a parse test in `tests/unit/form-schema.test.ts` and visibility rules in `tests/integration/`.

## How to add a new public form

1. Add the key to `FormType` in `prisma/schema.prisma` (migrate) and to `FormKey` in `forms/types.ts`.
2. Add a Zod schema in `forms/schemas.ts` and a definition (fields, labels, success message, `inboxEnv`) in `forms/definitions.ts`.
3. Add the inbox variable to `.env.example`.
4. Render `<FormSection form="NEW_KEY" />` on a page with `export const dynamic = "force-dynamic"` (fresh anti-spam token).
5. Add schema tests to `tests/unit/forms.test.ts` and a submission test to `tests/integration/forms.test.ts`.

## Running tests

| Command                                               | What                                                                                                                                                                   |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                                            | Vitest unit and integration tests. Integration tests need Docker Postgres and use the `shayog_test` database (run `npm run db:test:prepare` once after schema changes) |
| `npm run build && npm run test:e2e`                   | Playwright against a production server on port 3100 (uses the seeded dev database, Mailpit and storage)                                                                |
| `E2E_BASE_URL=http://localhost:3100 npm run test:e2e` | Reuse an already running server                                                                                                                                        |
| `npm run lint`, `npm run typecheck`                   | ESLint, `next typegen` + `tsc`                                                                                                                                         |

E2E tests create some records (stories, campaigns, submissions) in the dev database. Run `npm run db:seed` to reset content.

## Conventions

- Validate all input with Zod on the server. Never trust client values.
- Every state-changing admin action calls `authorize(action, resource)` first.
- Public content queries always use `visibleWhere()`.
- No personal data in logs or email subjects.
- Reference BRD requirement IDs in comments.
- Next.js 16 specifics: `params`/`searchParams` are Promises, `proxy.ts` replaces `middleware.ts`, and bundled docs are in
  `node_modules/next/dist/docs/`.
