# Issue draft: Optional two-factor authentication for admin users (FR-100)

**Type:** Feature · **Priority:** Must (BRD FR-100, "optional two-factor authentication") · **Status:** Not started

## Context

Admin login currently uses email + password (Argon2id), rate limiting (5 failed attempts per 15 minutes per IP and per
email) and 8-hour JWT sessions. FR-100 asks for _optional_ two-factor authentication. The `User.twoFactorEnabled` column
already exists and is shown on the Users page.

## Proposal

- TOTP (RFC 6238) authenticator-app codes, opt-in per user; SUPER_ADMIN can require it per role.
- Enrolment: show QR code + manual key, confirm with a valid code, then show 10 single-use recovery codes (hashed at rest).
- Login: after the password check succeeds, ask for the TOTP code before the session is issued (Auth.js credentials
  provider with a second step, or a short-lived "pending 2FA" token).
- Store the TOTP secret encrypted at rest (key from an environment variable), never logged.
- Rate limit code attempts the same way as passwords.
- Audit log entries for enable, disable and recovery-code use.

## Security review required

Authentication change. Needs human security review before merge (Medallia policy / BRD section 13).

## Acceptance criteria

- A user can enable and disable 2FA on their own account.
- With 2FA on, login without a valid code fails, and a recovery code works exactly once.
- Tests cover enrolment, login with and without a code, recovery codes, and rate limiting.
