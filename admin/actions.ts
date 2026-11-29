"use server";

/**
 * Generic content actions for the admin panel (Prompt 2.3, FR-102, FR-105, FR-106, FR-110).
 * Every action re-checks the signed-in user's permission on the server.
 * CSRF: Next.js Server Actions only accept POSTs whose Origin matches the Host.
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { JSONContent } from "@tiptap/core";
import { getResource } from "@/admin/resources";
import { parseResourceForm, type FieldErrors } from "@/admin/form-schema";
import { delegateFor } from "@/admin/delegate";
import { hooks } from "@/admin/hooks";
import type { ResourceDef } from "@/admin/types";
import { authorize } from "@/lib/session";
import { db } from "@/lib/db";
import { diffChanges, writeAudit } from "@/lib/audit";
import { altTextProblems } from "@/lib/content-checks";
import { istLocalToDate } from "@/lib/scheduling";
import { slugify } from "@/lib/slug";
import { buckets, deleteObject, newKey, putObject } from "@/lib/storage";
import { checkPdfUpload, safeFileName } from "@/lib/upload";
import type { Action } from "@/lib/rbac";

export interface SaveState {
  errors?: FieldErrors;
  message?: string;
}

type Intent = "save" | "draft" | "publish" | "schedule" | "unpublish";
const INTENTS: Intent[] = ["save", "draft", "publish", "schedule", "unpublish"];

function revalidateSite() {
  revalidatePath("/", "layout");
}

async function checkAltText(resource: ResourceDef, data: Record<string, unknown>) {
  const imageFields = resource.fields.filter((f) => f.type === "image");
  const ids = imageFields.map((f) => data[f.name]).filter((v): v is string => typeof v === "string");
  const assets = ids.length
    ? await db.asset.findMany({ where: { id: { in: ids } }, select: { id: true, alt: true } })
    : [];
  return altTextProblems({
    imageFields: imageFields.map((f) => {
      const id = data[f.name] as string | null;
      return { label: f.label, alt: id ? (assets.find((a) => a.id === id)?.alt ?? "") : null };
    }),
    richText: resource.fields
      .filter((f) => f.type === "richtext")
      .map((f) => ({ label: f.label, content: (data[f.name] as JSONContent) ?? null })),
  });
}

export async function saveResource(
  resourceKey: string,
  id: string | null,
  _prev: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const resource = getResource(resourceKey);
  if (!resource) return { message: "Unknown content type." };
  const rawIntent = String(formData.get("intent") ?? "save") as Intent;
  const intent: Intent = INTENTS.includes(rawIntent) ? rawIntent : "save";

  const needed: Action[] = [id ? "update" : "create"];
  if (resource.hasStatus && (intent === "publish" || intent === "schedule" || intent === "unpublish"))
    needed.push("publish");
  let user = null;
  for (const a of needed) {
    user = await authorize(a, resource.rbac);
    if (!user) return { message: "You do not have permission to do this." };
  }
  if (!user) return { message: "You do not have permission to do this." };

  const delegate = delegateFor(resource.model);
  const existing = id ? await delegate.findUnique({ where: { id }, include: resource.include }) : null;
  if (id && !existing) return { message: "This item no longer exists." };

  const parsed = parseResourceForm(resource, formData);
  if (!parsed.ok) return { errors: parsed.errors, message: "Please fix the highlighted fields." };
  const data = parsed.data;
  const errors: FieldErrors = {};
  const now = new Date();

  // Unique slug-type fields (slug, statistic key)
  for (const f of resource.fields.filter((x) => x.type === "slug")) {
    const value = data[f.name] as string;
    const clash = await delegate.findFirst({
      where: { [f.name]: value, ...(id ? { NOT: { id } } : {}) },
      select: { id: true },
    });
    if (clash)
      errors[f.name] = `Another ${resource.label.toLowerCase()} already uses this ${f.label.toLowerCase()}.`;
  }

  // Resource-specific rules
  const hook = hooks[resource.key];
  if (hook) Object.assign(errors, await hook({ data, existing, id, now }));

  // Alt text on image fields (update the asset if the editor typed new alt text)
  for (const f of resource.fields.filter((x) => x.type === "image")) {
    const assetId = data[f.name] as string | null;
    const alt = formData.get(`${f.name}__alt`);
    if (assetId && typeof alt === "string") {
      await db.asset.updateMany({ where: { id: assetId }, data: { alt: alt.trim().slice(0, 250) } });
    }
  }

  // Status and publish date
  if (resource.hasStatus) {
    const currentStatus = (existing?.status as string | undefined) ?? "DRAFT";
    const currentPublishedAt = (existing?.publishedAt as Date | null | undefined) ?? null;
    if (intent === "publish") {
      data.status = "PUBLISHED";
      data.publishedAt =
        currentPublishedAt && currentPublishedAt <= now && currentStatus === "PUBLISHED"
          ? currentPublishedAt
          : now;
    } else if (intent === "schedule") {
      const raw = String(formData.get("scheduledAt") ?? "");
      const when = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw) ? istLocalToDate(raw) : null;
      if (!when || when <= now) errors.scheduledAt = "Choose a future date and time to schedule publishing.";
      data.status = "SCHEDULED";
      data.publishedAt = when;
    } else if (intent === "unpublish" || intent === "draft") {
      data.status = "DRAFT";
      data.publishedAt = intent === "unpublish" ? null : currentPublishedAt;
    } else {
      data.status = currentStatus === "ARCHIVED" ? "DRAFT" : currentStatus;
      data.publishedAt = currentPublishedAt;
    }
    if (data.status === "PUBLISHED" || data.status === "SCHEDULED") {
      const problems = await checkAltText(resource, data);
      if (problems.length) return { errors, message: `Cannot publish yet. ${problems.join(" ")}` };
    }
  }

  if (Object.keys(errors).length) return { errors, message: "Please fix the highlighted fields." };

  // File fields (PDF to the private bucket)
  const oldKeys: string[] = [];
  for (const f of resource.fields.filter((x) => x.type === "file" && x.fileColumns)) {
    const cols = f.fileColumns!;
    const file = formData.get(f.name);
    if (formData.get(`${f.name}__remove`) === "on" && existing?.[cols.key]) {
      oldKeys.push(existing[cols.key] as string);
      data[cols.key] = null;
      data[cols.name] = null;
      data[cols.size] = null;
    }
    if (file instanceof File && file.size > 0) {
      const buf = Buffer.from(await file.arrayBuffer());
      const check = checkPdfUpload(buf, file.size);
      if (!check.ok)
        return { errors: { [f.name]: check.error }, message: "Please fix the highlighted fields." };
      const key = newKey(resource.key === "press" ? "press" : "documents", "pdf");
      await putObject(buckets.private(), key, buf, "application/pdf");
      if (existing?.[cols.key]) oldKeys.push(existing[cols.key] as string);
      data[cols.key] = key;
      data[cols.name] = safeFileName(file.name, "document.pdf");
      data[cols.size] = file.size;
    }
  }

  // Tags (blog)
  const tagField = resource.fields.find((f) => f.type === "tags");
  let tagNames: string[] | null = null;
  if (tagField) {
    tagNames = data[tagField.name] as string[];
    delete data[tagField.name];
    data[tagField.name] = {
      ...(id ? { set: [] } : {}),
      connectOrCreate: tagNames.map((name) => ({
        where: { name },
        create: { name, slug: slugify(name) || name.toLowerCase() },
      })),
    };
  }

  // Slug change on public content: keep the old URL working with a 301 (Prompt 7.1)
  const oldSlug = existing?.slug as string | undefined;
  const newSlug = data.slug as string | undefined;

  const saved = id ? await delegate.update({ where: { id }, data }) : await delegate.create({ data });
  const savedId = saved.id as string;

  if (resource.publicPath && oldSlug && newSlug && oldSlug !== newSlug && existing && existing.publishedAt) {
    await db.$transaction([
      db.slugRedirect.deleteMany({ where: { entityType: resource.key, oldSlug: newSlug } }),
      db.slugRedirect.updateMany({
        where: { entityType: resource.key, newSlug: oldSlug },
        data: { newSlug },
      }),
      db.slugRedirect.upsert({
        where: { entityType_oldSlug: { entityType: resource.key, oldSlug } },
        update: { newSlug },
        create: { entityType: resource.key, oldSlug, newSlug },
      }),
    ]);
  }

  for (const key of oldKeys) await deleteObject(buckets.private(), key).catch(() => undefined);

  // Audit (FR-106)
  const auditAfter: Record<string, unknown> = { ...data };
  if (tagField) auditAfter[tagField.name] = tagNames?.join(", ") ?? "";
  const auditBefore = existing ? { ...existing } : null;
  if (auditBefore && tagField)
    auditBefore[tagField.name] = ((existing?.tags as { name: string }[]) ?? []).map((t) => t.name).join(", ");
  const action = !id
    ? "CREATE"
    : intent === "publish" && existing?.status !== "PUBLISHED"
      ? "PUBLISH"
      : intent === "schedule"
        ? "SCHEDULE"
        : intent === "unpublish"
          ? "UNPUBLISH"
          : "UPDATE";
  await writeAudit({
    user,
    action: !id && intent === "publish" ? "PUBLISH" : action,
    entityType: resource.key,
    entityId: savedId,
    entityLabel: String(saved[resource.titleField] ?? savedId),
    changes: diffChanges(auditBefore, auditAfter),
  });

  revalidateSite();
  redirect(`/admin/content/${resource.key}/${savedId}?saved=${intent}`);
}

/** Bulk publish / unpublish / archive with a confirmation step in the UI (FR-110). */
export async function bulkAction(resourceKey: string, formData: FormData): Promise<void> {
  const resource = getResource(resourceKey);
  if (!resource || !resource.hasStatus) return;
  const op = String(formData.get("op"));
  const ids = formData.getAll("ids").map(String).filter(Boolean).slice(0, 100);
  if (!ids.length || !["publish", "unpublish", "archive"].includes(op))
    redirect(`/admin/content/${resourceKey}`);
  const user = await authorize(op === "archive" ? "delete" : "publish", resource.rbac);
  if (!user) redirect(`/admin/content/${resourceKey}?error=permission`);

  const delegate = delegateFor(resource.model);
  const items = await delegate.findMany({ where: { id: { in: ids } } });
  const now = new Date();
  let done = 0;
  let skipped = 0;
  for (const item of items) {
    const itemId = item.id as string;
    if (op === "publish") {
      if ((await checkAltText(resource, item)).length) {
        skipped++;
        continue;
      }
      if (resource.key === "campaigns" && item.featured === true && item.status !== "PUBLISHED") {
        // featured limit already enforced at save time; nothing extra here
      }
      await delegate.update({
        where: { id: itemId },
        data: { status: "PUBLISHED", publishedAt: (item.publishedAt as Date | null) ?? now },
      });
    } else if (op === "unpublish") {
      await delegate.update({ where: { id: itemId }, data: { status: "DRAFT" } });
    } else {
      await delegate.update({
        where: { id: itemId },
        data: { status: "ARCHIVED", ...(resource.key === "campaigns" ? { featured: false } : {}) },
      });
    }
    done++;
    await writeAudit({
      user,
      action: op === "publish" ? "PUBLISH" : op === "unpublish" ? "UNPUBLISH" : "ARCHIVE",
      entityType: resource.key,
      entityId: itemId,
      entityLabel: String(item[resource.titleField] ?? itemId),
      changes: {
        status: {
          from: item.status,
          to: op === "publish" ? "PUBLISHED" : op === "unpublish" ? "DRAFT" : "ARCHIVED",
        },
      },
    });
  }
  revalidateSite();
  redirect(`/admin/content/${resourceKey}?bulk=${op}&done=${done}&skipped=${skipped}`);
}

/** Soft delete: status ARCHIVED (Prompt 2.3). */
export async function archiveResource(resourceKey: string, id: string): Promise<void> {
  const resource = getResource(resourceKey);
  if (!resource || !resource.hasStatus) return;
  const user = await authorize("delete", resource.rbac);
  if (!user) redirect(`/admin/content/${resourceKey}/${id}?error=permission`);
  const delegate = delegateFor(resource.model);
  const item = await delegate.findUnique({ where: { id } });
  if (!item) redirect(`/admin/content/${resourceKey}`);
  await delegate.update({
    where: { id },
    data: { status: "ARCHIVED", ...(resource.key === "campaigns" ? { featured: false } : {}) },
  });
  await writeAudit({
    user,
    action: "ARCHIVE",
    entityType: resource.key,
    entityId: id,
    entityLabel: String(item[resource.titleField] ?? id),
    changes: { status: { from: item.status, to: "ARCHIVED" } },
  });
  revalidateSite();
  redirect(`/admin/content/${resourceKey}?archived=1`);
}

export interface PurgeState {
  error?: string;
}

/** Permanent delete: SUPER_ADMIN only, with a typed confirmation (Prompt 2.3). */
export async function purgeResource(
  resourceKey: string,
  id: string,
  _prev: PurgeState,
  formData: FormData,
): Promise<PurgeState> {
  const resource = getResource(resourceKey);
  if (!resource) return { error: "Unknown content type." };
  const user = await authorize("purge", resource.rbac);
  if (!user) return { error: "Only a Super Admin can permanently delete content." };
  if (String(formData.get("confirm") ?? "").trim() !== "DELETE")
    return { error: "Type DELETE in capitals to confirm." };
  const delegate = delegateFor(resource.model);
  const item = await delegate.findUnique({ where: { id } });
  if (!item) return { error: "This item no longer exists." };
  await delegate.delete({ where: { id } });
  const fileField = resource.fields.find((f) => f.type === "file" && f.fileColumns);
  const fileKey = fileField ? (item[fileField.fileColumns!.key] as string | null) : null;
  if (fileKey) await deleteObject(buckets.private(), fileKey).catch(() => undefined);
  await writeAudit({
    user,
    action: "DELETE",
    entityType: resource.key,
    entityId: id,
    entityLabel: String(item[resource.titleField] ?? id),
    changes: null,
  });
  revalidateSite();
  redirect(`/admin/content/${resourceKey}?deleted=1`);
}
