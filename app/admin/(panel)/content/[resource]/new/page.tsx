import Link from "next/link";
import { notFound } from "next/navigation";
import { getResource } from "@/admin/resources";
import { saveResource } from "@/admin/actions";
import { relationOptions, toFormValues } from "@/admin/load";
import { ResourceForm } from "@/components/admin/ResourceForm";
import { can } from "@/lib/rbac";
import { requirePermission } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/admin/content/[resource]/new">) {
  const r = getResource((await params).resource);
  return { title: r ? `New ${r.label.toLowerCase()}` : "New" };
}

export default async function NewResourcePage({ params }: PageProps<"/admin/content/[resource]/new">) {
  const { resource: key } = await params;
  const resource = getResource(key);
  if (!resource) notFound();
  const user = await requirePermission("create", resource.rbac);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <p className="text-sm">
        <Link href={`/admin/content/${key}`} className="text-primary-700 hover:underline">
          ← {resource.labelPlural}
        </Link>
      </p>
      <h1 className="text-2xl font-bold text-primary-900">New {resource.label.toLowerCase()}</h1>
      <ResourceForm
        fields={resource.fields}
        values={await toFormValues(resource, null)}
        relationOptions={await relationOptions(resource)}
        action={saveResource.bind(null, key, null)}
        hasStatus={resource.hasStatus}
        status={null}
        canPublish={can(user, "publish", resource.rbac)}
        isNew
      />
    </div>
  );
}
