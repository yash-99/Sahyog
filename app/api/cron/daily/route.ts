import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { runDailyJob } from "@/lib/cron";

/** Daily scheduler endpoint for a host cron (Phase 2 hosting). Requires `Authorization: Bearer <CRON_SECRET>`. */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET ?? "";
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const ok =
    secret.length >= 16 &&
    given.length === secret.length &&
    timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await runDailyJob();
  revalidatePath("/", "layout");
  return NextResponse.json(result);
}
