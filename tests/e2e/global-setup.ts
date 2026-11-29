import "dotenv/config";
import { Client } from "pg";

/** Local e2e runs: clear rate-limit counters so earlier runs cannot lock out test users. */
import { writeFileSync, mkdirSync } from "node:fs";

/** Default browser state for e2e: cookie choice already made (reject non-essential) so the banner stays out of the way. */
export const STORAGE_STATE = "test-results/.auth/consent.json";

export default async function globalSetup() {
  mkdirSync("test-results/.auth", { recursive: true });
  const value = encodeURIComponent(JSON.stringify({ v: 1, analytics: false, embeds: false, ts: Date.now() }));
  writeFileSync(
    STORAGE_STATE,
    JSON.stringify({
      cookies: [
        {
          name: "sv_consent",
          value,
          domain: "localhost",
          path: "/",
          expires: -1,
          httpOnly: false,
          secure: false,
          sameSite: "Lax",
        },
      ],
      origins: [],
    }),
  );
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  await client.query('DELETE FROM "RateLimitHit"');
  await client.end();
}
