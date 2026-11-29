/**
 * Ordering helpers for navigation items and homepage sections (FR-108).
 * Pure functions so the ordering rules are unit-tested.
 */
export interface Orderable {
  id: string;
  displayOrder: number;
}

/** Moves `id` one place up or down among its siblings and returns the new orders (0..n-1). */
export function moveItem<T extends Orderable>(
  items: T[],
  id: string,
  direction: "up" | "down",
): { id: string; displayOrder: number }[] {
  const sorted = [...items].sort((a, b) => a.displayOrder - b.displayOrder);
  const i = sorted.findIndex((x) => x.id === id);
  if (i === -1) return sorted.map((x, idx) => ({ id: x.id, displayOrder: idx }));
  const j = direction === "up" ? i - 1 : i + 1;
  if (j >= 0 && j < sorted.length) [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
  return sorted.map((x, idx) => ({ id: x.id, displayOrder: idx }));
}

/** Validates the one-level nesting rule: a child cannot itself have a parent. */
export function canNestUnder(parent: { parentId: string | null } | null): boolean {
  return parent === null || parent.parentId === null;
}
