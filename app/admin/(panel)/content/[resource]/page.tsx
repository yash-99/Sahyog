import Link from "next/link";
import { notFound } from "next/navigation";
import { getResource } from "@/admin/resources";
import { delegateFor } from "@/admin/delegate";
import { bulkAction } from "@/admin/actions";
import { BulkTable } from "@/components/admin/BulkTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { can } from "@/lib/rbac";
import { requirePermission } from "@/lib/session";
import { formatDate } from "@/lib/format";
import type { ListColumn } from "@/admin/types";

const PAGE_SIZE = 20;
const STATUSES = ["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"];

function cell(col: ListColumn, row: Record<string, unknown>) {
  const v = row[col.field];
  switch (col.format) {
    case "status":
      return <StatusBadge status={String(v)} />;
    case "date":
      return v ? formatDate(v as Date) : "—";
    case "boolean":
      return v ? "Yes" : "No";
    case "relation":
      return ((v as Record<string, unknown> | null)?.[col.relationLabel ?? "name"] as string) ?? "—";
    default:
      return v === null || v === undefined || v === "" ? "—" : String(v);
  }
}

export async function generateMetadata({ params }: PageProps<"/admin/content/[resource]">) {
  const r = getResource((await params).resource);
  return { title: r?.labelPlural ?? "Content" };
}

/** Generic list view (Prompt 2.3): search, status filter, 20 per page, bulk actions. */
export default async function ResourceListPage({
  params,
  searchParams,
}: PageProps<"/admin/content/[resource]">) {
  const { resource: key } = await params;
  const resource = getResource(key);
  if (!resource) notFound();
  const user = await requirePermission("read", resource.rbac);
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const status = typeof sp.status === "string" && STATUSES.includes(sp.status) ? sp.status : "";
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Record<string, unknown> = {};
  if (q) where.OR = resource.searchFields.map((f) => ({ [f]: { contains: q, mode: "insensitive" } }));
  if (resource.hasStatus) where.status = status ? status : { not: "ARCHIVED" };

  const delegate = delegateFor(resource.model);
  const [total, rows] = await Promise.all([
    delegate.count({ where }),
    delegate.findMany({
      where,
      orderBy: resource.orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: resource.include,
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (p: number) =>
    `?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), page: String(p) })}`;
  const flash = sp.bulk
    ? `Bulk ${sp.bulk}: ${sp.done} updated${Number(sp.skipped) ? `, ${sp.skipped} skipped (missing alt text)` : ""}.`
    : sp.archived
      ? "Item archived."
      : sp.deleted
        ? "Item permanently deleted."
        : sp.error === "permission"
          ? "You do not have permission for that action."
          : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-900">{resource.labelPlural}</h1>
          <p className="text-sm text-muted">
            {total} item{total === 1 ? "" : "s"}
          </p>
        </div>
        {can(user, "create", resource.rbac) && (
          <Link
            href={`/admin/content/${key}/new`}
            className="rounded-full bg-primary-700 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-800"
          >
            New {resource.label.toLowerCase()}
          </Link>
        )}
      </div>
      {flash && (
        <p role="status" className="rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-900">
          {flash}
        </p>
      )}
      <form className="flex flex-wrap items-end gap-3" role="search">
        <div>
          <label htmlFor="q" className="block text-xs font-medium text-muted">
            Search
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            className="mt-1 w-64 rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        {resource.hasStatus && (
          <div>
            <label htmlFor="status" className="block text-xs font-medium text-muted">
              Status
            </label>
            <select
              id="status"
              name="status"
              defaultValue={status}
              className="mt-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="">All (except archived)</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0) + s.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </div>
        )}
        <button
          type="submit"
          className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          Apply
        </button>
      </form>
      <BulkTable
        headers={resource.columns.map((c) => c.label)}
        rows={rows.map((r) => ({ id: r.id as string, cells: resource.columns.map((c) => cell(c, r)) }))}
        editBase={`/admin/content/${key}`}
        action={bulkAction.bind(null, key)}
        canPublish={can(user, "publish", resource.rbac)}
        canArchive={can(user, "delete", resource.rbac)}
        hasStatus={resource.hasStatus}
      />
      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between text-sm">
          <span className="text-muted">
            Page {page} of {pages}
          </span>
          <span className="flex gap-2">
            {page > 1 && (
              <Link
                href={qs(page - 1)}
                className="rounded-full border border-gray-300 bg-white px-3 py-1.5 hover:bg-gray-50"
              >
                Previous
              </Link>
            )}
            {page < pages && (
              <Link
                href={qs(page + 1)}
                className="rounded-full border border-gray-300 bg-white px-3 py-1.5 hover:bg-gray-50"
              >
                Next
              </Link>
            )}
          </span>
        </nav>
      )}
    </div>
  );
}
