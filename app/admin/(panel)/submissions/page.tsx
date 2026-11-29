import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { formatDate } from "@/lib/format";
import { formLabels } from "@/forms/definitions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import type { FormKey } from "@/forms/types";

export const metadata = { title: "Form submissions" };
const TYPES = Object.keys(formLabels) as FormKey[];
const STATUSES = ["NEW", "IN_REVIEW", "CLOSED"] as const;
const PAGE = 20;

/** Form submissions (FR-087): filter by type and status. Contains personal data: restricted roles only. */
export default async function SubmissionsPage({ searchParams }: PageProps<"/admin/submissions">) {
  await requirePermission("read", "submission");
  const sp = await searchParams;
  const type = TYPES.find((t) => t === sp.type);
  const status = STATUSES.find((s) => s === sp.status);
  const page = Math.max(1, Number(sp.page) || 1);
  const where = { ...(type ? { formType: type } : {}), ...(status ? { status } : {}) };
  const [total, rows] = await Promise.all([
    db.formSubmission.count({ where }),
    db.formSubmission.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE,
      take: PAGE,
      select: { id: true, formType: true, status: true, createdAt: true, attachmentKey: true },
    }),
  ]);
  const qs = (p: number) =>
    `?${new URLSearchParams({ ...(type ? { type } : {}), ...(status ? { status } : {}), page: String(p) })}`;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-900">Form submissions</h1>
      <p className="text-sm text-muted">
        These records contain personal data. Do not copy them outside the admin panel. Deletion requests must
        be handled within 2 working days (BRD 10.6).
      </p>
      <form className="flex flex-wrap items-end gap-3">
        <label className="text-xs font-medium text-muted">
          Form
          <select
            name="type"
            defaultValue={type ?? ""}
            className="mt-1 block rounded border border-gray-300 px-2 py-1.5 text-sm text-ink"
          >
            <option value="">All forms</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {formLabels[t]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-muted">
          Status
          <select
            name="status"
            defaultValue={status ?? ""}
            className="mt-1 block rounded border border-gray-300 px-2 py-1.5 text-sm text-ink"
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ").toLowerCase()}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="rounded-full border border-gray-300 bg-white px-3 py-1.5 text-sm">
          Apply
        </button>
      </form>
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-100">
        <table className="min-w-full divide-y divide-gray-100 text-sm">
          <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-muted">
            <tr>
              <th scope="col" className="px-4 py-3">
                Submission
              </th>
              <th scope="col" className="px-4 py-3">
                Form
              </th>
              <th scope="col" className="px-4 py-3">
                Received
              </th>
              <th scope="col" className="px-4 py-3">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-muted">
                  No submissions.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/submissions/${r.id}`}
                    className="font-medium text-primary-700 hover:underline"
                  >
                    #{r.id.slice(-8).toUpperCase()}
                  </Link>
                  {r.attachmentKey && <span className="ml-2 text-xs text-muted">(resume)</span>}
                </td>
                <td className="px-4 py-3">{formLabels[r.formType]}</td>
                <td className="px-4 py-3 text-muted">
                  {formatDate(r.createdAt, { hour: "2-digit", minute: "2-digit" })}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={r.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="flex justify-between text-sm text-muted">
        <span>{total} submissions</span>
        <span className="flex gap-3">
          {page > 1 && (
            <Link href={qs(page - 1)} className="text-primary-700 hover:underline">
              Previous
            </Link>
          )}
          {page * PAGE < total && (
            <Link href={qs(page + 1)} className="text-primary-700 hover:underline">
              Next
            </Link>
          )}
        </span>
      </p>
    </div>
  );
}
