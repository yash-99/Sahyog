import Link from "next/link";
import { notFound } from "next/navigation";
import { getResource } from "@/admin/resources";
import { archiveResource, purgeResource, saveResource } from "@/admin/actions";
import { delegateFor } from "@/admin/delegate";
import { previewUrl, relationOptions, toFormValues } from "@/admin/load";
import { ResourceForm } from "@/components/admin/ResourceForm";
import { DangerZone } from "@/components/admin/DangerZone";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { can } from "@/lib/rbac";
import { requirePermission } from "@/lib/session";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { toIstLocal } from "@/lib/scheduling";

export async function generateMetadata({ params }: PageProps<"/admin/content/[resource]/[id]">) {
  const r = getResource((await params).resource);
  return { title: r ? `Edit ${r.label.toLowerCase()}` : "Edit" };
}

const savedMessages: Record<string, string> = {
  draft: "Draft saved.",
  save: "Changes saved.",
  publish: "Published. It is now live on the website.",
  schedule: "Scheduled. It will go live at the chosen time.",
  unpublish: "Unpublished. It has been removed from the website.",
};

export default async function EditResourcePage({
  params,
  searchParams,
}: PageProps<"/admin/content/[resource]/[id]">) {
  const { resource: key, id } = await params;
  const resource = getResource(key);
  if (!resource) notFound();
  // Opening the editor requires update permission (e.g. a Viewer cannot open the campaigns editor).
  const user = await requirePermission("update", resource.rbac);
  const item = await delegateFor(resource.model).findUnique({ where: { id }, include: resource.include });
  if (!item) notFound();
  const sp = await searchParams;
  const saved = typeof sp.saved === "string" ? savedMessages[sp.saved] : null;
  const status = resource.hasStatus ? String(item.status) : null;
  const publishedAt = item.publishedAt as Date | null | undefined;
  const history = await db.auditLog.findMany({
    where: { entityType: key, entityId: id },
    orderBy: { createdAt: "desc" },
    take: 10,
    select: { id: true, action: true, userEmail: true, createdAt: true, changes: true },
  });
  const publicHref =
    resource.publicPath && status === "PUBLISHED"
      ? resource.publicPath.replace(":slug", String(item.slug ?? "")).replace(":id", id)
      : null;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 xl:grid-cols-[minmax(0,1fr)_280px]">
      <div className="space-y-6">
        <p className="text-sm">
          <Link href={`/admin/content/${key}`} className="text-primary-700 hover:underline">
            ← {resource.labelPlural}
          </Link>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-primary-900">
            {String(item[resource.titleField] ?? resource.label)}
          </h1>
          {status && <StatusBadge status={status} />}
          {status === "SCHEDULED" && publishedAt && (
            <span className="text-sm text-muted">
              Goes live {formatDate(publishedAt, { hour: "2-digit", minute: "2-digit" })} IST
            </span>
          )}
          {publicHref && (
            <a
              href={publicHref}
              target="_blank"
              rel="noopener"
              className="text-sm font-medium text-primary-700 hover:underline"
            >
              View live<span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
        {saved && (
          <p
            role="status"
            className="rounded-lg bg-primary-50 px-4 py-3 text-sm font-medium text-primary-900"
          >
            {saved}
          </p>
        )}
        <ResourceForm
          fields={resource.fields}
          values={await toFormValues(resource, item)}
          relationOptions={await relationOptions(resource, id)}
          action={saveResource.bind(null, key, id)}
          hasStatus={resource.hasStatus}
          status={status}
          canPublish={can(user, "publish", resource.rbac)}
          isNew={false}
          previewUrl={previewUrl(resource, id)}
          scheduledAt={status === "SCHEDULED" && publishedAt ? toIstLocal(publishedAt) : null}
        />
        <DangerZone
          archive={resource.hasStatus ? archiveResource.bind(null, key, id) : null}
          purge={purgeResource.bind(null, key, id)}
          canArchive={resource.hasStatus && can(user, "delete", resource.rbac)}
          canPurge={can(user, "purge", resource.rbac)}
          isArchived={status === "ARCHIVED"}
        />
      </div>
      <aside
        aria-labelledby="history"
        className="h-fit rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100"
      >
        <h2 id="history" className="font-semibold text-primary-900">
          Change history
        </h2>
        <ol className="mt-3 space-y-3 text-sm">
          {history.length === 0 && <li className="text-muted">No changes recorded yet.</li>}
          {history.map((h) => (
            <li key={h.id} className="border-l-2 border-primary-200 pl-3">
              <p className="font-medium">{h.action.charAt(0) + h.action.slice(1).toLowerCase()}</p>
              <p className="text-xs text-muted">
                {h.userEmail ?? "system"} · {formatDate(h.createdAt, { hour: "2-digit", minute: "2-digit" })}
              </p>
              {h.changes && typeof h.changes === "object" && (
                <p className="text-xs text-muted">
                  Fields: {Object.keys(h.changes as object).join(", ") || "—"}
                </p>
              )}
            </li>
          ))}
        </ol>
        <Link
          href={`/admin/audit?entity=${key}&id=${id}`}
          className="mt-4 inline-block text-sm text-primary-700 hover:underline"
        >
          Full audit log
        </Link>
      </aside>
    </div>
  );
}
