import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { authorize } from "@/lib/session";

/** Media library listing for the image picker. */
export async function GET(req: Request) {
  const user = (await authorize("read", "content")) ?? (await authorize("read", "campaign"));
  if (!user) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 100) ?? "";
  const assets = await db.asset.findMany({
    where: q
      ? {
          OR: [
            { alt: { contains: q, mode: "insensitive" } },
            { filename: { contains: q, mode: "insensitive" } },
          ],
        }
      : {},
    orderBy: { createdAt: "desc" },
    take: 60,
    select: { id: true, url: true, alt: true },
  });
  return NextResponse.json({ assets }, { headers: { "Cache-Control": "no-store" } });
}
