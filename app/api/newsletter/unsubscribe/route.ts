import { NextResponse } from "next/server";
import { unsubscribe } from "@/lib/newsletter";

/** Unsubscribe link in every email (FR-086). Takes effect immediately. POST supports RFC 8058 one-click. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const ok = await unsubscribe(url.searchParams.get("token"));
  return NextResponse.redirect(new URL(`/newsletter/unsubscribed?status=${ok ? "ok" : "invalid"}`, url), 303);
}

export async function POST(req: Request) {
  const ok = await unsubscribe(new URL(req.url).searchParams.get("token"));
  return new NextResponse(null, { status: ok ? 200 : 400 });
}
