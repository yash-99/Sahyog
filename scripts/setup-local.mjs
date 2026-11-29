#!/usr/bin/env node
/**
 * Local setup helper (development only).
 *  1. Creates .env from .env.example with random local-only secrets, if .env does not exist.
 *  2. Writes docker/seaweedfs/s3.json (gitignored) from the S3 credentials in .env:
 *     - an admin identity for the app
 *     No anonymous access: visitors get files only through the app (/media/*, permission-checked downloads).
 * Never prints secret values.
 */
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const rand = (n = 32) => randomBytes(n).toString("base64url");

if (!existsSync(".env")) {
  const pg = rand(18);
  const devPw = `Dev-${rand(12)}`;
  const values = {
    POSTGRES_PASSWORD: pg,
    DATABASE_URL: `postgresql://sahyog:${pg}@localhost:5432/sahyog`,
    TEST_DATABASE_URL: `postgresql://sahyog:${pg}@localhost:5432/shayog_test`,
    AUTH_SECRET: rand(),
    NEXTAUTH_SECRET: "",
    SIGNING_SECRET: rand(),
    CRON_SECRET: rand(),
    S3_ACCESS_KEY_ID: `local${rand(8)}`,
    S3_SECRET_ACCESS_KEY: rand(24),
    FORM_INBOX_VOLUNTEER: "volunteer@sahyog.local",
    FORM_INBOX_INTERNSHIP: "internship@sahyog.local",
    FORM_INBOX_CORPORATE: "csr@sahyog.local",
    FORM_INBOX_SCHOOL: "schools@sahyog.local",
    FORM_INBOX_CONTACT: "contact@sahyog.local",
    FORM_INBOX_CAREERS: "careers@sahyog.local",
    SEED_ADMIN_EMAIL: "admin@sahyog.local",
    SEED_ADMIN_PASSWORD: `Admin-${rand(12)}`,
    SEED_DEV_PASSWORD: devPw,
  };
  values.NEXTAUTH_SECRET = values.AUTH_SECRET;
  const out = readFileSync(".env.example", "utf8")
    .split("\n")
    .map((line) => {
      const m = line.match(/^([A-Z0-9_]+)=/);
      return m && m[1] in values ? `${m[1]}=${values[m[1]]}` : line;
    })
    .join("\n")
    .replace("PLACEHOLDERS ONLY", "LOCAL DEVELOPMENT VALUES - DO NOT COMMIT");
  writeFileSync(".env", out, { mode: 0o600 });
  console.log("Created .env with random local-only secrets (see SEED_* entries for dev logins).");
} else {
  console.log(".env already exists - leaving it unchanged.");
}

const env = Object.fromEntries(
  readFileSync(".env", "utf8")
    .split("\n")
    .map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2].replace(/^"|"$/g, "")]),
);

mkdirSync("docker/seaweedfs", { recursive: true });
const s3 = {
  identities: [
    {
      name: "app",
      credentials: [{ accessKey: env.S3_ACCESS_KEY_ID, secretKey: env.S3_SECRET_ACCESS_KEY }],
      actions: ["Admin", "Read", "List", "Tagging", "Write"],
    },
  ],
};
writeFileSync("docker/seaweedfs/s3.json", JSON.stringify(s3, null, 2), { mode: 0o600 });
console.log("Wrote docker/seaweedfs/s3.json (gitignored).");
