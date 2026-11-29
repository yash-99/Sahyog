/** Applies migrations to the local test database (TEST_DATABASE_URL). Never touches the dev database. */
import "dotenv/config";
import { execSync } from "node:child_process";

const url = process.env.TEST_DATABASE_URL;
if (!url || !/shayog_test/.test(url)) {
  console.error("TEST_DATABASE_URL must point at the shayog_test database.");
  process.exit(1);
}
execSync("npx prisma migrate deploy", { stdio: "inherit", env: { ...process.env, DATABASE_URL: url } });
