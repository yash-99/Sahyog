import { NextResponse } from "next/server";
import { confirmSubscription } from "@/lib/newsletter";

/** Double opt-in confirmation link (FR-086). */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const result = await confirmSubscription(url.searchParams.get("token"));
  return NextResponse.redirect(new URL(`/newsletter/confirmed?status=${result}`, url), 303);
}
