import "server-only";
import { db } from "@/lib/db";
import { visibleWhere } from "@/lib/scheduling";
import { assetSelect, toImage } from "@/lib/data/mappers";
import type { RichText } from "@/lib/types/content";

const include = { image: assetSelect } as const;
type Row = NonNullable<Awaited<ReturnType<typeof db.event.findFirst<{ include: typeof include }>>>>;

function map(e: Row) {
  return {
    slug: e.slug,
    title: e.title,
    startsAt: e.startsAt.toISOString(),
    endsAt: e.endsAt?.toISOString() ?? null,
    venue: e.venue,
    description: e.description as RichText,
    registrationUrl: e.registrationUrl,
    image: toImage(e.image),
  };
}

/** Events and workshops (FR-046), same status rules as other content. */
export async function listEvents(now = new Date()) {
  const rows = await db.event.findMany({ where: visibleWhere(now), orderBy: { startsAt: "asc" }, include });
  const all = rows.map(map);
  return {
    upcoming: all.filter((e) => new Date(e.endsAt ?? e.startsAt) >= now),
    past: all.filter((e) => new Date(e.endsAt ?? e.startsAt) < now).reverse(),
  };
}

export async function getEvent(slug: string) {
  const e = await db.event.findFirst({ where: { slug, ...visibleWhere() }, include });
  return e ? map(e) : null;
}
