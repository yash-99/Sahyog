import "server-only";
import { db } from "@/lib/db";
import { delegateFor } from "@/admin/delegate";
import type { ResourceDef } from "@/admin/types";
import type { FormValues } from "@/components/admin/ResourceForm";
import { toIstLocal, toIstYmd } from "@/lib/scheduling";
import { createToken, TTL } from "@/lib/signing";

/** Converts a database row into string values for the client form. */
export async function toFormValues(
  resource: ResourceDef,
  item: Record<string, unknown> | null,
): Promise<FormValues> {
  const values: FormValues = {};
  const imageIds = resource.fields
    .filter((f) => f.type === "image")
    .map((f) => item?.[f.name])
    .filter((v): v is string => typeof v === "string");
  const assets = imageIds.length
    ? await db.asset.findMany({ where: { id: { in: imageIds } }, select: { id: true, url: true, alt: true } })
    : [];
  for (const f of resource.fields) {
    const v = item?.[f.name];
    switch (f.type) {
      case "date":
        values[f.name] = v instanceof Date ? toIstYmd(v) : "";
        break;
      case "datetime":
        values[f.name] = v instanceof Date ? toIstLocal(v) : "";
        break;
      case "richtext":
        values[f.name] = v ? JSON.stringify(v) : "";
        break;
      case "boolean":
        values[f.name] = v === true || (!item && ["enabled"].includes(f.name));
        break;
      case "image":
        values[f.name] = assets.find((a) => a.id === v) ?? null;
        break;
      case "tags":
        values[f.name] = ((item?.tags as { name: string }[]) ?? []).map((t) => t.name).join(", ");
        break;
      case "file":
        values[f.name] = f.fileColumns ? ((item?.[f.fileColumns.name] as string | null) ?? null) : null;
        break;
      default:
        values[f.name] = v === null || v === undefined ? "" : String(v);
    }
  }
  return values;
}

export async function relationOptions(resource: ResourceDef, excludeId?: string) {
  const out: Record<string, { value: string; label: string }[]> = {};
  for (const f of resource.fields.filter((x) => x.type === "relation" && x.relation)) {
    const rel = f.relation!;
    const rows = await delegateFor(rel.model).findMany({
      where: {
        ...(rel.where ?? {}),
        ...(excludeId && rel.model === resource.model ? { id: { not: excludeId } } : {}),
      },
      orderBy: rel.orderBy ?? { [rel.labelField]: "asc" },
      select: { id: true, [rel.labelField]: true },
      take: 500,
    });
    out[f.name] = rows.map((r) => ({ value: r.id as string, label: String(r[rel.labelField]) }));
  }
  return out;
}

/** Signed preview link, valid for 24 hours and only for signed-in admins (Prompt 3.1). */
export function previewUrl(resource: ResourceDef, id: string): string | null {
  if (!resource.previewable) return null;
  const token = createToken("preview", { r: resource.key, id }, TTL.preview);
  return `/preview/${resource.key}/${id}?token=${encodeURIComponent(token)}`;
}
