import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Audit log" };
const PAGE = 50;

/** Audit log (FR-106): who changed what and when. */
export default async function AuditPage({ searchParams }: PageProps<"/admin/audit">) {
  await requirePermission("read", "audit");
  const sp = await searchParams;
  const entity = typeof sp.entity === "string" ? sp.entity.slice(0, 40) : "";
  const id = typeof sp.id === "string" ? sp.id.slice(0, 40) : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const where = { ...(entity ? { entityType: entity } : {}), ...(id ? { entityId: id } : {}) };
  const [total, rows] = await Promise.all([
    db.auditLog.count({ where }),
    db.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE }),
  ]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-900">Audit log</h1>
      <form className="flex flex-wrap items-end gap-3">
        <label className="text-xs font-medium text-muted">
          Content type
          <input
            name="entity"
            defaultValue={entity}
            placeholder="e.g. stories"
            className="mt-1 block rounded border border-gray-300 px-2 py-1.5 text-sm text-ink"
          />
        </label>
        <button type="submit" className="rounded-full border border-gray-300 bg-white px-3 py-1.5 text-sm">
          Filter
        </button>
        {(entity || id) && (
          <Link href="/admin/audit" className="text-sm text-primary-700 hover:underline">
            Clear
          </Link>
        )}
      </form>
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-100">
        <table className="min-w-full divide-y divide-gray-100 text-sm">
          <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-muted">
            <tr>
              <th scope="col" className="px-4 py-3">
                When (IST)
              </th>
              <th scope="col" className="px-4 py-3">
                User
              </th>
              <th scope="col" className="px-4 py-3">
                Action
              </th>
              <th scope="col" className="px-4 py-3">
                Item
              </th>
              <th scope="col" className="px-4 py-3">
                Changed fields
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap px-4 py-2 text-muted">
                  {formatDate(r.createdAt, { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </td>
                <td className="px-4 py-2">{r.userEmail ?? "system"}</td>
                <td className="px-4 py-2 font-medium">{r.action}</td>
                <td className="px-4 py-2">
                  {r.entityType}: {r.entityLabel ?? r.entityId}
                </td>
                <td className="px-4 py-2 text-muted">
                  {r.changes && typeof r.changes === "object"
                    ? Object.keys(r.changes as object).join(", ")
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted">
        {total} entries · page {page}
        {page * PAGE < total && (
          <>
            {" "}
            ·{" "}
            <Link
              className="text-primary-700 hover:underline"
              href={`?${new URLSearchParams({ entity, id, page: String(page + 1) })}`}
            >
              Older
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
