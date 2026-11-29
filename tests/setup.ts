import "dotenv/config";

// Integration tests run against the dedicated local test database, never the dev database.
if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
}
process.env.SIGNING_SECRET ||= "test-signing-secret-not-for-production";
