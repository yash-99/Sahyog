"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { authorize } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { canNestUnder, moveItem } from "@/lib/ordering";

/** Navigation and footer link management (FR-108). */
const itemSchema = z
  .object({
    label: z.string().trim().min(1, "Label is required").max(60),
    url: z
      .string()
      .trim()
      .max(300)
      .refine(
        (v) => v === "" || /^(\/(?!\/)|https?:\/\/)/.test(v),
        "Use a site path starting with / or a full URL",
      )
      .transform((v) => v || null),
    pageId: z
      .string()
      .trim()
      .max(40)
      .transform((v) => v || null),
    openInNewTab: z.preprocess((v) => v === "on", z.boolean()),
  })
  .refine((v) => v.url || v.pageId || true, "Choose a page or enter a URL");

const LOCATIONS = ["HEADER", "FOOTER_QUICK", "FOOTER_LEGAL"] as const;

async function guard() {
  const user = await authorize("update", "site");
  if (!user) redirect("/admin/navigation?error=permission");
  return user;
}

function done(msg: string): never {
  revalidatePath("/", "layout");
  redirect(`/admin/navigation?ok=${encodeURIComponent(msg)}`);
}

export async function addNavItem(formData: FormData) {
  const user = await guard();
  const location = z.enum(LOCATIONS).safeParse(formData.get("location"));
  const parsed = itemSchema.safeParse({
    label: formData.get("label"),
    url: formData.get("url") ?? "",
    pageId: formData.get("pageId") ?? "",
    openInNewTab: formData.get("openInNewTab"),
  });
  if (!location.success || !parsed.success)
    redirect(
      `/admin/navigation?error=${encodeURIComponent(parsed.error?.issues[0]?.message ?? "Invalid item")}`,
    );
  const parentId = String(formData.get("parentId") ?? "") || null;
  if (parentId) {
    const parent = await db.navigationItem.findUnique({
      where: { id: parentId },
      select: { parentId: true, location: true },
    });
    if (!parent || !canNestUnder(parent) || parent.location !== "HEADER")
      redirect("/admin/navigation?error=Only+one+level+of+nesting+is+allowed");
  }
  const count = await db.navigationItem.count({ where: { location: location.data, parentId } });
  const item = await db.navigationItem.create({
    data: { ...parsed.data, location: location.data, parentId, displayOrder: count },
  });
  await writeAudit({
    user,
    action: "CREATE",
    entityType: "navigation",
    entityId: item.id,
    entityLabel: item.label,
    changes: { label: { from: null, to: item.label } },
  });
  done("Link added.");
}

export async function updateNavItem(id: string, formData: FormData) {
  const user = await guard();
  const parsed = itemSchema.safeParse({
    label: formData.get("label"),
    url: formData.get("url") ?? "",
    pageId: formData.get("pageId") ?? "",
    openInNewTab: formData.get("openInNewTab"),
  });
  if (!parsed.success)
    redirect(
      `/admin/navigation?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Invalid item")}`,
    );
  const before = await db.navigationItem.findUnique({ where: { id } });
  if (!before) redirect("/admin/navigation");
  await db.navigationItem.update({ where: { id }, data: parsed.data });
  await writeAudit({
    user,
    action: "UPDATE",
    entityType: "navigation",
    entityId: id,
    entityLabel: parsed.data.label,
    changes: {
      label: { from: before.label, to: parsed.data.label },
      url: { from: before.url, to: parsed.data.url },
    },
  });
  done("Link updated.");
}

export async function moveNavItem(id: string, direction: "up" | "down") {
  const user = await guard();
  const item = await db.navigationItem.findUnique({ where: { id } });
  if (!item) redirect("/admin/navigation");
  const siblings = await db.navigationItem.findMany({
    where: { location: item.location, parentId: item.parentId },
    select: { id: true, displayOrder: true },
  });
  const orders = moveItem(siblings, id, direction);
  await db.$transaction(
    orders.map((o) =>
      db.navigationItem.update({ where: { id: o.id }, data: { displayOrder: o.displayOrder } }),
    ),
  );
  await writeAudit({
    user,
    action: "UPDATE",
    entityType: "navigation",
    entityId: id,
    entityLabel: item.label,
    changes: { order: { from: item.displayOrder, to: direction } },
  });
  done("Order updated.");
}

export async function deleteNavItem(id: string) {
  const user = await guard();
  const item = await db.navigationItem.findUnique({ where: { id } });
  if (!item) redirect("/admin/navigation");
  await db.navigationItem.delete({ where: { id } });
  await writeAudit({
    user,
    action: "DELETE",
    entityType: "navigation",
    entityId: id,
    entityLabel: item.label,
  });
  done("Link removed.");
}
