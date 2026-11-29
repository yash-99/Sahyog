/** Runs the daily scheduled job directly against the database (local use or a host cron). */
import "dotenv/config";
import { runDailyJob } from "../lib/cron";

runDailyJob()
  .then((r) => {
    console.log("Daily job finished:", JSON.stringify(r));
    process.exit(0);
  })
  .catch((err) => {
    console.error("Daily job failed:", err instanceof Error ? err.message : err);
    process.exit(1);
  });
