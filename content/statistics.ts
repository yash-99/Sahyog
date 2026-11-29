import type { Statistic } from "@/lib/types/content";

/**
 * Impact statistics (FR-002, FR-023). Source: docs/ShayogDetails.pdf ("Our Presence and Reach", Solar Lights Project).
 * TODO(org): "children reached" (BRD FR-002) is not in the organisation profile; add it when available.
 */
const UPDATED = "2026-11-28";

export const statistics: Statistic[] = [
  { key: "projects", label: "Projects executed", value: 50, suffix: "+", updatedAt: UPDATED },
  { key: "villages", label: "Villages impacted", value: 100, suffix: "+", updatedAt: UPDATED },
  { key: "schools", label: "Schools reached", value: 100, suffix: "+", updatedAt: UPDATED },
  { key: "states", label: "States of presence", value: 5, suffix: null, updatedAt: UPDATED },
  { key: "infrastructure", label: "Infrastructure developments", value: 50, suffix: "+", updatedAt: UPDATED },
  {
    key: "solar-lights",
    label: "Solar streetlights installed",
    value: 2000,
    suffix: "+",
    updatedAt: UPDATED,
  },
];

export const homepageStatKeys = ["projects", "villages", "schools", "states"];

export const statByKey = (key: string) => statistics.find((s) => s.key === key);
