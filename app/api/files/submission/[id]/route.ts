import { db } from "@/lib/db";
import { authorize } from "@/lib/session";
import { verifyToken } from "@/lib/signing";
import { buckets, getObject } from "@/lib/storage";
import { writeAudit } from "@/lib/audit";

/**
 * Resume download (Prompt 4.2). Requires a signed-in user with submission access (Editor, Fundraising, Super Admin)
 * AND a signed token that expires after 5 minutes. Files are never public.
 */
export async function GET(req: Request, ctx: RouteContext<"/api/files/submission/[id]">) {
  const { id } = await ctx.params;
  const user = await authorize("read", "submission");
  if (!user) return new Response("Forbidden", { status: 403 });
  const token = new URL(req.url).searchParams.get("token");
  const check = verifyToken<{ id: string }>(token, "attachment");
  if (!check.ok || check.data.id !== id)
    return new Response(
      check.ok ? "Invalid link" : "This download link has expired. Reopen the submission to get a new link.",
      { status: 410 },
    );
  const sub = await db.formSubmission.findUnique({
    where: { id },
    select: { attachmentKey: true, attachmentName: true, formType: true },
  });
  if (!sub?.attachmentKey) return new Response("Not found", { status: 404 });
  const obj = await getObject(buckets.private(), sub.attachmentKey);
  await writeAudit({
    user,
    action: "UPDATE",
    entityType: "submission",
    entityId: id,
    entityLabel: `${sub.formType} attachment downloaded`,
    changes: null,
  });
  return new Response(obj.body.transformToWebStream(), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${(sub.attachmentName ?? "resume.pdf").replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
