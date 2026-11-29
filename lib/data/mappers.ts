import type { ImageRef, Statistic } from "@/lib/types/content";

export type AssetRow = { url: string; alt: string } | null | undefined;

export const toImage = (a: AssetRow): ImageRef | null => (a ? { src: a.url, alt: a.alt } : null);

export const toStat = (s: {
  key: string;
  label: string;
  value: number;
  suffix: string | null;
  unit: string | null;
  valueUpdatedAt: Date;
}): Statistic => ({
  key: s.key,
  label: s.label,
  value: s.value,
  suffix: s.suffix,
  unit: s.unit,
  updatedAt: s.valueUpdatedAt.toISOString(),
});

export const assetSelect = { select: { url: true, alt: true } } as const;
