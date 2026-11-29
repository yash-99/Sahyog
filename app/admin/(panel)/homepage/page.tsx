import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { requirePermission } from "@/lib/session";
import { moveSection, toggleSection } from "./actions";

export const metadata = { title: "Homepage sections" };

export default async function HomepageSectionsPage({ searchParams }: PageProps<"/admin/homepage">) {
  const user = await requirePermission("read", "site");
  const editable = can(user, "update", "site");
  const sp = await searchParams;
  const sections = await db.homepageSection.findMany({ orderBy: { displayOrder: "asc" } });
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-900">Homepage sections</h1>
        <p className="text-sm text-muted">
          Reorder sections and turn them on or off. Section content is edited under Homepage in the sidebar.
        </p>
      </div>
      {sp.ok && (
        <p role="status" className="rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-900">
          Homepage updated.
        </p>
      )}
      <ol className="space-y-2">
        {sections.map((s, i) => (
          <li
            key={s.id}
            className="flex items-center justify-between rounded-lg bg-white p-3 ring-1 ring-gray-200"
          >
            <span className={s.enabled ? "font-medium" : "text-muted line-through"}>
              {i + 1}. {s.label}
              {!s.enabled && <span className="sr-only"> (hidden)</span>}
            </span>
            {editable && (
              <span className="flex gap-1">
                <form action={moveSection.bind(null, s.id, "up")}>
                  <button
                    type="submit"
                    disabled={i === 0}
                    aria-label={`Move ${s.label} up`}
                    className="rounded border border-gray-300 px-2 py-1 text-sm disabled:opacity-30"
                  >
                    ↑
                  </button>
                </form>
                <form action={moveSection.bind(null, s.id, "down")}>
                  <button
                    type="submit"
                    disabled={i === sections.length - 1}
                    aria-label={`Move ${s.label} down`}
                    className="rounded border border-gray-300 px-2 py-1 text-sm disabled:opacity-30"
                  >
                    ↓
                  </button>
                </form>
                <form action={toggleSection.bind(null, s.id)}>
                  <button type="submit" className="rounded border border-gray-300 px-3 py-1 text-sm">
                    {s.enabled ? "Hide" : "Show"}
                    <span className="sr-only"> {s.label}</span>
                  </button>
                </form>
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
