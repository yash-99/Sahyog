# Security review (Prompt 8.2), before release

**Scope:** the whole codebase in this folder, as of the end of Phase 8 (local build).
**Status:** report only. **Nothing has been fixed yet**, as the prompt pack instructs. Review with the security team first.
Anything touching authentication, authorization or encryption needs human sign-off (Medallia policy, BRD section 13).

**Method:** code reading of every admin page, server action and route handler; searches for secrets, raw SQL, HTML
injection points and logging; `npm audit`; behaviour verified by the automated tests (`npm test`, `npm run test:e2e`).

## Summary

| Severity | Count |
| -------- | ----- |
| Critical | 0     |
| High     | 2     |
| Medium   | 8     |
| Low      | 8     |

## What was checked and found sound

| Check                                | Result                                                                                                                                                                                                                                                                                                                                                                                    | Evidence                                                                                                                                                                                |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hard-coded secrets in the repository | None found. All keys come from environment variables. `.env` and `docker/seaweedfs/s3.json` are gitignored, and `.env.example` holds placeholders only.                                                                                                                                                                                                                                   | Searched for key patterns, private keys and connection strings with passwords. The only matches are template strings in `scripts/setup-local.mjs` that build `.env` from random values. |
| Secrets in git history               | **Not checked.** The folder is not a git repository. Run a secret scanner (for example gitleaks) on the repository once it exists.                                                                                                                                                                                                                                                        | —                                                                                                                                                                                       |
| Authorization on admin pages         | Every page under `app/admin/(panel)` calls `requireAdmin()` or `requirePermission(action, resource)`, which re-reads the user from the database on each request. `proxy.ts` is only an optimistic redirect.                                                                                                                                                                               | `lib/session.ts`, `lib/rbac.ts`, e2e: viewer blocked from the campaigns editor and submissions                                                                                          |
| Authorization on server actions      | Every admin action calls `authorize()` (navigation uses a shared `guard()` in all 4 actions). Public actions (forms, newsletter, login) are intentionally unauthenticated and rate limited.                                                                                                                                                                                               | `admin/actions.ts`, `app/admin/(panel)/*/actions.ts`                                                                                                                                    |
| Authorization on API routes          | `/api/admin/upload`: authorize + same-origin + rate limit. `/api/admin/assets`: authorize. `/api/files/submission/[id]`: authorize + 5-minute signed token. `/api/cron/daily`: bearer secret with constant-time compare. `/downloads/*`: published records only. `/media/*`: only generated image keys.                                                                                   | route files under `app/`                                                                                                                                                                |
| SQL injection                        | Prisma's parameterised API everywhere. One raw query in app code (`lib/redirect-lookup.ts`) uses `$1/$2` parameters. `$executeRawUnsafe` appears only in a test helper, which refuses to run unless the database name contains `shayog_test`.                                                                                                                                             | search for `queryRaw`, `executeRaw`, `.query(`                                                                                                                                          |
| XSS in rich text                     | TipTap JSON is rendered on the server, then sanitised with DOMPurify using a strict allowlist: no scripts, styles, iframes or event handlers. `javascript:`/`data:` URLs are removed, external links are forced to `rel="noopener noreferrer nofollow"`, and only `/…` or `https:` image sources are allowed. JSON-LD escapes `<`. Those are the only two `dangerouslySetInnerHTML` uses. | `lib/richtext.ts`, `components/ui/JsonLd.tsx`, `tests/unit/richtext.test.ts`                                                                                                            |
| File uploads                         | Type checked by magic bytes, not by name or MIME: JPG/PNG/WebP for images, PDF for documents and resumes. 5 MB limit. Images are re-encoded to WebP by sharp, which strips metadata and blocks SVG/HTML payloads. Private files go to a bucket with no anonymous access. File names are sanitised.                                                                                        | `lib/upload.ts`, `tests/unit/upload.test.ts`                                                                                                                                            |
| CSRF                                 | Server Actions only accept same-origin POSTs (Next.js Origin/Host check). The upload route checks Origin. Auth.js has its own CSRF token. The cron route needs a secret. See M1 for the newsletter GET links.                                                                                                                                                                             | —                                                                                                                                                                                       |
| Rate limiting                        | Login: 5 failures per 15 minutes per IP and per email. Forms and newsletter: 5 per 10 minutes per IP. Uploads: 60 per 10 minutes per user. Stored in PostgreSQL.                                                                                                                                                                                                                          | `lib/rate-limit.ts`, unit/integration/e2e tests                                                                                                                                         |
| Logging of personal data             | No personal data is logged. The only app log line writes the error _type_ from email sending. Auth.js logs `CredentialsSignin` without the email. Stored IPs are one-way hashed.                                                                                                                                                                                                          | search for `console.*`                                                                                                                                                                  |
| Passwords                            | Argon2id (19 MiB, t=2), dummy-hash verification for unknown emails (timing), minimum 12 characters.                                                                                                                                                                                                                                                                                       | `lib/password.ts`                                                                                                                                                                       |
| Dependencies                         | `npm audit`: **0 vulnerabilities** (all and production-only). Patched nodemailer (v10) and `effect` are forced with npm `overrides`; Auth.js declares an older optional peer (D-003).                                                                                                                                                                                                     | `npm audit` output                                                                                                                                                                      |

## Findings

### High

**H1. Per-IP limits trust the `X-Forwarded-For` header.** `lib/request.ts` takes the client IP from `X-Forwarded-For`, so a
client can send any value and bypass per-IP limits on login, forms and newsletter sign-ups. The per-email login limit still
holds, but public forms can be flooded. _Recommendation:_ in Phase 2 hosting, trust the header only from the known reverse
proxy (or use the platform's verified client IP), and add a global per-form cap.

**H2. Uploaded resumes are not malware-scanned.** `forms/actions.ts` has a `scanAttachment()` hook that returns
`not_scanned`. Files are private and downloadable only by authorised staff, but staff open untrusted PDFs.
_Recommendation:_ connect a scanner (for example ClamAV) before launch, and quarantine files until they are scanned.

### Medium

**M1. Newsletter confirm and unsubscribe change state on GET.** `/api/newsletter/confirm` and `/unsubscribe` act as soon as the
link is fetched. Email security scanners that pre-fetch links can confirm a subscription the person never approved (which
weakens double opt-in) or unsubscribe someone. _Recommendation:_ a landing page with a button that POSTs. Keep
RFC 8058 one-click POST for unsubscribe.

**M2. Login lockout can be used to block a known admin.** Five wrong passwords lock that email for 15 minutes from any IP.
_Recommendation:_ progressive delays or a CAPTCHA after several failures instead of a hard lock, plus alerting.

**M3. JWT sessions cannot be revoked one by one.** Deactivation and role changes apply immediately because each request re-reads
the user, but a stolen session cookie for an _active_ user stays valid for up to 8 hours, and signing out elsewhere doesn't
end it. _Recommendation:_ database sessions or a per-user session version checked on each request.

**M4. Two-factor authentication is not implemented** (FR-100, optional). See `docs/todo-2fa.md`.

**M5. No Content-Security-Policy or HSTS headers.** `nosniff`, `X-Frame-Options`, `Referrer-Policy` and `Permissions-Policy`
are set (`next.config.ts`). _Recommendation:_ add a CSP (nonce-based for scripts; YouTube/Vimeo/Maps allowed only in
`frame-src`) and HSTS once HTTPS is live in Phase 2.

**M6. Form submissions cannot be deleted from the admin panel.** BRD 10.6 requires data deletion requests to be handled within
2 working days, but there is no delete or retention tooling for `FormSubmission` or `Subscriber`. Removal currently needs
database access. _Recommendation:_ add a Super-Admin delete with typed confirmation and an audit entry, plus a retention
policy (for example auto-delete closed submissions after N months), confirmed with legal counsel (DPDP Act 2023).

**M7. Users cannot change their own password, and temporary passwords never expire.** A Super Admin sets the first password
and there is no self-service change or reset flow. _Recommendation:_ force a change at first login, add a change-password
page, and add a reset flow (signed, short-lived email link).

**M8. Public PDFs are served inline from the site's own origin.** `/downloads/*` uses `Content-Disposition: inline`. PDFs can
contain scripts that some viewers run. _Recommendation:_ serve as `attachment`, or add `Content-Security-Policy: sandbox`
on download responses.

### Low

**L1.** `/api/admin/assets` lets any signed-in role, including Viewer, list every uploaded image (read-only metadata).
**L2.** `/media/*` serves any generated image key without checking whether the content using it is published. Keys are
random UUIDs, so they can't be guessed, but draft images are reachable if someone shares the URL.
**L3.** Admin server actions are not rate limited (they require authentication).
**L4.** Notification emails include the full submission (personal data) in the body (the subject has none). Make sure team
inboxes have restricted access, or switch to a link-only email.
**L5.** Login successes and failures are not written to the audit log (the content audit log covers content only).
**L6.** `serverActions.bodySizeLimit` is 6 MB for resume uploads. This is acceptable, but every action accepts that size.
Consider moving uploads to a dedicated route handler.
**L7.** `AUTH_TRUST_HOST=true` and `experimental.authInterrupts` are enabled. Review both for the production host and
the Next.js upgrade path.
**L8.** The seed script resets content tables. It refuses only when `NODE_ENV=production`. Don't run it against shared
databases.

## Recommended next steps

1. Security team reviews this report (especially H1, H2, M1 to M3, M6, M7).
2. Fix the accepted items in a separate change with tests. Authentication and authorization changes need human sign-off.
3. Re-run `npm audit`, a secret scanner on the git repository, and a DAST scan against the Phase 2 staging host.
