# Operations

Phase 1 runs locally only. Hosting, domain, SSL and backups are Phase 2 (BRD section 12).

## Services (local)

| Service                   | Port (127.0.0.1)        | Data                                                                 |
| ------------------------- | ----------------------- | -------------------------------------------------------------------- |
| PostgreSQL 16             | 5432                    | Docker volume `sahyog_pgdata` (databases `sahyog` and `shayog_test`) |
| SeaweedFS (S3 API)        | 8333                    | Docker volume `sahyog_storagedata` (buckets `media`, `private`)      |
| Mailpit (SMTP + inbox UI) | 1025 / 8025             | in memory                                                            |
| Next.js                   | 3000 (dev) / 3100 (e2e) | —                                                                    |

`docker compose up -d` starts them and `docker compose down` stops them. `docker compose down -v` **deletes all local data**, so
confirm before running it.

## Scheduled jobs

| Job                             | How                                                                                                                         | When                                                          |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Daily publisher (`lib/cron.ts`) | `npm run cron:daily` locally, or `POST /api/cron/daily` with `Authorization: Bearer $CRON_SECRET` from the host's scheduler | Once a day (suggested 00:05 Asia/Kolkata). More often is fine |

What it does: publishes SCHEDULED items whose time has passed, unfeatures ended campaigns, and prunes old rate-limit records.
Public pages also check dates themselves, so a late job never shows content early or hides it late. Results go to the
audit log (`scheduler`).

## Backups (Phase 2 expectations, BRD 10.7)

- Daily automated PostgreSQL backups, 30-day retention, stored in a different location from the database. Test a restore at
  least quarterly.
- Back up the private bucket (resumes, PDFs) and media bucket daily. Resumes contain personal data: encrypt backups and restrict
  access.
- The database is the source of truth. `content/*.ts` is only seed data.

## Rotating secrets

| Secret                    | Effect of rotating                                                                                                                | Steps                                                                                                                                   |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `AUTH_SECRET`             | Signs everyone out                                                                                                                | Generate a new value (`openssl rand -base64 32`), update the host environment, restart                                                  |
| `SIGNING_SECRET`          | Invalidates open preview links, newsletter confirm and unsubscribe links in sent emails, download links and in-flight form tokens | Rotate in a quiet period. Sent unsubscribe links stop working, so keep the old value available if you need a grace period (code change) |
| `CRON_SECRET`             | The scheduler must use the new value                                                                                              | Update the scheduler and the app environment together                                                                                   |
| Database password         | —                                                                                                                                 | Change it in Postgres, update `DATABASE_URL`, restart                                                                                   |
| `S3_ACCESS_KEY_ID/SECRET` | —                                                                                                                                 | Create new keys in the storage provider, update the env, restart, delete the old keys                                                   |
| SMTP credentials          | —                                                                                                                                 | Update `SMTP_*`, restart, send a test form                                                                                              |

Never put secrets in the repository, tickets or chat. Store them in the hosting platform's secret manager.

## Before each release

`npm audit`, `npm run lint && npm run typecheck && npm test`, `npm run build && npm run test:e2e`, and review
`docs/SECURITY_REVIEW.md` for open items.
