import { db } from "@/lib/db";
import { visibleWhere } from "@/lib/scheduling";
import { buckets, getObject } from "@/lib/storage";

/**
 * Public PDF downloads for press releases and documents (FR-042, FR-045, FR-053).
 * Served only while the record is PUBLISHED; drafts and archived files return 404.
 */
export async function GET(_req: Request, ctx: RouteContext<"/downloads/[kind]/[id]">) {
  const { kind, id } = await ctx.params;
  const where = { id, ...visibleWhere() };
  const rec =
    kind === "press"
      ? await db.pressRelease.findFirst({ where, select: { fileKey: true, fileName: true } })
      : kind === "documents"
        ? await db.document.findFirst({ where, select: { fileKey: true, fileName: true } })
        : null;
  if (!rec?.fileKey) return new Response("Not found", { status: 404 });
  try {
    const obj = await getObject(buckets.private(), rec.fileKey);
    return new Response(obj.body.transformToWebStream(), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${(rec.fileName ?? "document.pdf").replace(/"/g, "")}"`,
        "Cache-Control": "public, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
