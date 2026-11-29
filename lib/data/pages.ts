import "server-only";
import { db } from "@/lib/db";
import { visibleWhere } from "@/lib/scheduling";
import type { ImageRef, RichText, Seo } from "@/lib/types/content";
import { assetSelect, toImage } from "@/lib/data/mappers";

export interface PageData {
  slug: string;
  title: string;
  summary: string | null;
  heroImage: ImageRef | null;
  body: RichText;
  seo: Seo;
  updatedAt: Date;
}

const include = { heroImage: assetSelect, ogImage: assetSelect } as const;

function map(
  p: NonNullable<Awaited<ReturnType<typeof db.page.findFirst<{ include: typeof include }>>>>,
): PageData {
  return {
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    heroImage: toImage(p.heroImage),
    body: p.body as RichText,
    seo: { metaTitle: p.metaTitle, metaDescription: p.metaDescription, ogImage: p.ogImage?.url ?? null },
    updatedAt: p.updatedAt,
  };
}

export async function getPage(slug: string): Promise<PageData | null> {
  const p = await db.page.findFirst({ where: { slug, ...visibleWhere() }, include });
  return p ? map(p) : null;
}

export async function getPageForPreview(id: string): Promise<PageData | null> {
  const p = await db.page.findUnique({ where: { id }, include });
  return p ? map(p) : null;
}
