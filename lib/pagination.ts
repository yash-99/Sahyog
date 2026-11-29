/** Pagination helpers (Prompt 5.1: 12 per page). Pure functions, unit-tested at the boundaries. */
export const LIST_PAGE_SIZE = 12;

export interface PageInfo {
  page: number;
  pageCount: number;
  skip: number;
  take: number;
  total: number;
}

/** Clamps the requested page into range. Invalid input becomes page 1. */
export function paginate(requested: unknown, total: number, size = LIST_PAGE_SIZE): PageInfo {
  const pageCount = Math.max(1, Math.ceil(total / size));
  const n = Math.floor(Number(requested));
  const page = Number.isFinite(n) && n >= 1 ? Math.min(n, pageCount) : 1;
  return { page, pageCount, skip: (page - 1) * size, take: size, total };
}
