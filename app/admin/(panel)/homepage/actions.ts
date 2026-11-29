"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { authorize } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { moveItem } from "@/lib/ordering";

/** Homepage section order and visibility (FR-108). */
export async function moveSection(id: string, direction: "up" | "down") {
  const user = await authorize("update", "site");
  if (!user) redirect("/admin/homepage?error=permission");
  const all = await db.homepageSection.findMany({ select: { id: true, displayOrder: true, label: true } });
  const orders = moveItem(all, id, direction);
  await db.$transaction(
    orders.map((o) =>
      db.homepageSection.update({ where: { id: o.id }, data: { displayOrder: o.displayOrder } }),
    ),
  );
  await writeAudit({
    user,
    action: "UPDATE",
    entityType: "homepage",
    entityId: id,
    entityLabel: all.find((a) => a.id === id)?.label,
    changes: { order: { from: null, to: direction } },
  });
  revalidatePath("/", "layout");
  redirect("/admin/homepage?ok=1");
}

export async function toggleSection(id: string) {
  const user = await authorize("update", "site");
  if (!user) redirect("/admin/homepage?error=permission");
  const s = await db.homepageSection.findUnique({ where: { id } });
  if (!s) redirect("/admin/homepage");
  await db.homepageSection.update({ where: { id }, data: { enabled: !s.enabled } });
  await writeAudit({
    user,
    action: "UPDATE",
    entityType: "homepage",
    entityId: id,
    entityLabel: s.label,
    changes: { enabled: { from: s.enabled, to: !s.enabled } },
  });
  revalidatePath("/", "layout");
  redirect("/admin/homepage?ok=1");
}
