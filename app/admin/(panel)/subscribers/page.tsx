import { db } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";

export const metadata = { title: "Newsletter subscribers" };

export default async function SubscribersPage({ searchParams }: PageProps<"/admin/subscribers">) {
  await requirePermission("read", "subscriber");
  const sp = await searchParams;
  const status = ["PENDING", "CONFIRMED", "UNSUBSCRIBED"].find((s) => s === sp.status) as
    "PENDING" | "CONFIRMED" | "UNSUBSCRIBED" | undefined;
  const [counts, rows] = await Promise.all([
    db.subscriber.groupBy({ by: ["status"], _count: true }),
    db.subscriber.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" }, take: 200 }),
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary-900">Newsletter subscribers</h1>
      <p className="text-sm text-muted">
        Only confirmed subscribers receive newsletters (double opt-in, FR-086). Confirmed:{" "}
        {count("CONFIRMED")} · Pending: {count("PENDING")} · Unsubscribed: {count("UNSUBSCRIBED")}
      </p>
      <form className="flex items-end gap-3">
        <label className="text-xs font-medium text-muted">
          Status
          <select
            name="status"
            defaultValue={status ?? ""}
            className="mt-1 block rounded border border-gray-300 px-2 py-1.5 text-sm text-ink"
          >
            <option value="">All</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PENDING">Pending</option>
            <option value="UNSUBSCRIBED">Unsubscribed</option>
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
                Email
              </th>
              <th scope="col" className="px-4 py-3">
                Status
              </th>
              <th scope="col" className="px-4 py-3">
                Consent recorded
              </th>
              <th scope="col" className="px-4 py-3">
                Signed up
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-muted">
                  No subscribers.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2">{r.email}</td>
                <td className="px-4 py-2">
                  <StatusBadge status={r.status} />
                </td>
                <td className="px-4 py-2 text-muted">
                  {r.consentAt ? formatDate(r.consentAt, { hour: "2-digit", minute: "2-digit" }) : "—"}
                </td>
                <td className="px-4 py-2 text-muted">{formatDate(r.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
