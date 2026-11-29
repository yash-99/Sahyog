import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { requirePermission } from "@/lib/session";
import { formatDate } from "@/lib/format";
import { formatBytes } from "@/lib/upload";
import { attachmentUrl } from "@/lib/files";
import { formDefinitions, formLabels } from "@/forms/definitions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { updateSubmission } from "../actions";

export const metadata = { title: "Submission" };

export default async function SubmissionPage({ params, searchParams }: PageProps<"/admin/submissions/[id]">) {
  const user = await requirePermission("read", "submission");
  const { id } = await params;
  const sp = await searchParams;
  const sub = await db.formSubmission.findUnique({
    where: { id },
    include: { jobPosting: { select: { title: true } } },
  });
  if (!sub) notFound();
  const def = formDefinitions[sub.formType];
  const data = (sub.data ?? {}) as Record<string, unknown>;
  const label = (k: string) =>
    k === "consentAt" ? "Consent given at" : (def.fields.find((f) => f.name === k)?.label ?? k);
  const editable = can(user, "update", "submission");
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <p className="text-sm">
        <Link href="/admin/submissions" className="text-primary-700 hover:underline">
          ← Form submissions
        </Link>
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-primary-900">
          {formLabels[sub.formType]} #{sub.id.slice(-8).toUpperCase()}
        </h1>
        <StatusBadge status={sub.status} />
      </div>
      {sp.saved && (
        <p role="status" className="rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-900">
          Saved.
        </p>
      )}
      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
        <p className="text-sm text-muted">
          Received {formatDate(sub.createdAt, { hour: "2-digit", minute: "2-digit" })} IST
        </p>
        <dl className="mt-4 divide-y divide-gray-100 text-sm">
          {sub.jobPosting && (
            <div className="grid grid-cols-3 gap-4 py-2">
              <dt className="font-medium">Role</dt>
              <dd className="col-span-2">{sub.jobPosting.title}</dd>
            </div>
          )}
          {Object.entries(data).map(([k, v]) => (
            <div key={k} className="grid grid-cols-3 gap-4 py-2">
              <dt className="font-medium">{label(k)}</dt>
              <dd className="col-span-2 whitespace-pre-wrap break-words">
                {v === null || v === ""
                  ? "—"
                  : k === "consentAt"
                    ? formatDate(String(v), { hour: "2-digit", minute: "2-digit" })
                    : String(v)}
              </dd>
            </div>
          ))}
        </dl>
        {sub.attachmentKey && (
          <p className="mt-4 text-sm">
            <a
              href={attachmentUrl(sub.id)}
              className="inline-flex rounded-full bg-primary-700 px-4 py-2 font-semibold text-white hover:bg-primary-800"
            >
              Download resume ({sub.attachmentName}
              {sub.attachmentSize ? `, ${formatBytes(sub.attachmentSize)}` : ""})
            </a>
            <span className="ml-2 text-xs text-muted">
              Link valid for 5 minutes. Not virus-scanned yet (TODO).
            </span>
          </p>
        )}
      </section>
      <form
        action={updateSubmission.bind(null, sub.id)}
        className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100"
      >
        <fieldset disabled={!editable} className="space-y-4">
          <label className="block text-sm font-medium">
            Status
            <select
              name="status"
              defaultValue={sub.status}
              className="mt-1 block rounded-lg border border-gray-300 px-3 py-2"
            >
              <option value="NEW">New</option>
              <option value="IN_REVIEW">In review</option>
              <option value="CLOSED">Closed</option>
            </select>
          </label>
          <label className="block text-sm font-medium">
            Internal note (not visible to the applicant)
            <textarea
              name="internalNote"
              defaultValue={sub.internalNote ?? ""}
              rows={4}
              maxLength={2000}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </label>
          {editable && (
            <button
              type="submit"
              className="rounded-full bg-primary-700 px-5 py-2 text-sm font-semibold text-white"
            >
              Save
            </button>
          )}
        </fieldset>
      </form>
    </div>
  );
}
