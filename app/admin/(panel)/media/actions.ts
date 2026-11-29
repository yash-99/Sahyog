"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { authorize } from "@/lib/session";
import { writeAudit } from "@/lib/audit";

export async function updateAlt(id: string, formData: FormData) {
  const user = await authorize("update", "content");
  if (!user) redirect("/admin/media?error=permission");
  const alt = String(formData.get("alt") ?? "")
    .trim()
    .slice(0, 250);
  const before = await db.asset.findUnique({ where: { id } });
  if (!before) redirect("/admin/media");
  await db.asset.update({ where: { id }, data: { alt } });
  await writeAudit({
    user,
    action: "UPDATE",
    entityType: "media",
    entityId: id,
    entityLabel: before.filename,
    changes: { alt: { from: before.alt, to: alt } },
  });
  revalidatePath("/", "layout");
  redirect(`/admin/media?ok=1${formData.get("missing") ? "&missing=1" : ""}`);
}
