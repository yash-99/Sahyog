# Sahyog Vikas Foundation website

A dynamic NGO website with an admin CMS, built from `docs/BRD_NGO_Dynamic_Website.md`.
Organisation details come from `docs/ShayogDetails.pdf`. **Everything runs locally**: there is no hosting, cloud service or deployment.

## Prerequisites

- Node.js 20.9+ (tested on 24)
- Docker Desktop (for PostgreSQL, SeaweedFS S3 storage and the Mailpit email inbox)

## First-time setup

```bash
npm install                 # also generates the Prisma client
npm run setup:local         # creates .env with random local-only secrets and the storage config
docker compose up -d        # Postgres :5432, S3 storage :8333, Mailpit :1025/:8025 (all bound to 127.0.0.1)
npm run setup:storage       # creates the "media" (public) and "private" buckets
npm run db:migrate          # applies database migrations
npm run db:seed             # loads organisation content and dev users
npm run dev                 # http://localhost:3000
```

Dev admin logins are printed by the seed script:

| Role                                    | Email                                                           | Password                        |
| --------------------------------------- | --------------------------------------------------------------- | ------------------------------- |
| Super Admin                             | `SEED_ADMIN_EMAIL` (default `admin@sahyog.local`)               | `SEED_ADMIN_PASSWORD` in `.env` |
| Editor / Fundraising / Finance / Viewer | `editor@` / `fundraising@` / `finance@` / `viewer@sahyog.local` | `SEED_DEV_PASSWORD` in `.env`   |

Re-running `npm run db:seed` resets all content to the seed data (users are kept).

## Useful URLs (local)

| What                  | URL                         |
| --------------------- | --------------------------- |
| Website               | http://localhost:3000       |
| Admin panel           | http://localhost:3000/admin |
| Email inbox (Mailpit) | http://localhost:8025       |
| Prisma Studio         | `npm run db:studio`         |

## Scripts

| Script                               | Purpose                                                                                         |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `dev`, `build`, `start`              | Next.js development server, production build, production server                                 |
| `lint`, `typecheck`, `format`        | ESLint, TypeScript (`next typegen` + `tsc`), Prettier                                           |
| `test`                               | Vitest unit and integration tests (integration tests use the `shayog_test` database)            |
| `test:e2e`                           | Playwright end-to-end tests against a production build on port 3100 (run `npm run build` first) |
| `db:migrate`, `db:seed`, `db:studio` | Prisma migrations, seed data, data browser                                                      |
| `cron:daily`                         | Daily scheduler: publishes scheduled content and archives ended campaigns (Asia/Kolkata)        |

## Testing

```bash
npm run db:test:prepare     # once, and after schema changes: migrates the shayog_test database
npm test                    # unit + integration (Vitest)
npm run build && npm run test:e2e   # end-to-end (Playwright, Chromium) against a production server on :3100
```

## Updating impact figures (annual report cycle)

Impact numbers live in the database (`Statistic`), not in code. In the admin panel go to **Homepage → Impact statistics**,
edit the value and save. The homepage counter, the programme pages linked to that statistic and the "Figures updated on" date
all change together. `content/statistics.ts` is only the initial seed (from `docs/ShayogDetails.pdf`).

## Environment variables

See `.env.example`. It holds placeholders only. Never commit `.env`.

## Docs

| File                                                         | Purpose                                                                      |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| `docs/BRD_NGO_Dynamic_Website.md`                            | Requirements                                                                 |
| `docs/ShayogDetails.pdf`                                     | Organisation profile (source of names, address, programmes, figures, photos) |
| `docs/ADMIN_GUIDE.md`                                        | How editors create, publish, schedule and archive content                    |
| `docs/DEVELOPER_GUIDE.md`                                    | Architecture, folders, adding content types and forms, tests                 |
| `docs/OPERATIONS.md`                                         | Services, scheduled job, backups, secret rotation                            |
| `docs/REQUIREMENTS_TRACE.md`                                 | Each BRD requirement mapped to code, tests and status                        |
| `docs/SECURITY_REVIEW.md`                                    | Pre-release security review (findings not yet fixed)                         |
| `docs/ACCESSIBILITY_REPORT.md`, `docs/PERFORMANCE_REPORT.md` | Audit results                                                                |
| `docs/DECISIONS.md`, `docs/SCHEMA.md`, `docs/todo-2fa.md`    | Decisions, data model, 2FA issue draft                                       |
