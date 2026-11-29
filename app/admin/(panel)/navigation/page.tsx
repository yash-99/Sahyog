import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { requirePermission } from "@/lib/session";
import { addNavItem, deleteNavItem, moveNavItem, updateNavItem } from "./actions";

export const metadata = { title: "Navigation & footer" };

type Item = Awaited<ReturnType<typeof db.navigationItem.findMany>>[number];

function ItemRow({
  item,
  pages,
  editable,
  first,
  last,
}: {
  item: Item;
  pages: { id: string; title: string }[];
  editable: boolean;
  first: boolean;
  last: boolean;
}) {
  return (
    <div className="flex flex-wrap items-end gap-2 rounded-lg bg-white p-3 ring-1 ring-gray-200">
      <form action={updateNavItem.bind(null, item.id)} className="flex flex-1 flex-wrap items-end gap-2">
        <label className="text-xs font-medium text-muted">
          Label
          <input
            name="label"
            defaultValue={item.label}
            disabled={!editable}
            className="mt-1 block w-44 rounded border border-gray-300 px-2 py-1 text-sm text-ink"
          />
        </label>
        <label className="text-xs font-medium text-muted">
          URL
          <input
            name="url"
            defaultValue={item.url ?? ""}
            disabled={!editable}
            className="mt-1 block w-56 rounded border border-gray-300 px-2 py-1 font-mono text-sm text-ink"
          />
        </label>
        <label className="text-xs font-medium text-muted">
          or page
          <select
            name="pageId"
            defaultValue={item.pageId ?? ""}
            disabled={!editable}
            className="mt-1 block w-44 rounded border border-gray-300 px-2 py-1 text-sm text-ink"
          >
            <option value="">—</option>
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-1 text-xs font-medium text-muted">
          <input
            type="checkbox"
            name="openInNewTab"
            defaultChecked={item.openInNewTab}
            disabled={!editable}
          />{" "}
          New tab
        </label>
        {editable && (
          <button
            type="submit"
            className="rounded-full bg-primary-700 px-3 py-1 text-sm font-semibold text-white"
          >
            Save<span className="sr-only"> {item.label}</span>
          </button>
        )}
      </form>
      {editable && (
        <div className="flex gap-1">
          <form action={moveNavItem.bind(null, item.id, "up")}>
            <button
              type="submit"
              disabled={first}
              className="rounded border border-gray-300 px-2 py-1 text-sm disabled:opacity-30"
              aria-label={`Move ${item.label} up`}
            >
              ↑
            </button>
          </form>
          <form action={moveNavItem.bind(null, item.id, "down")}>
            <button
              type="submit"
              disabled={last}
              className="rounded border border-gray-300 px-2 py-1 text-sm disabled:opacity-30"
              aria-label={`Move ${item.label} down`}
            >
              ↓
            </button>
          </form>
          <form action={deleteNavItem.bind(null, item.id)}>
            <button
              type="submit"
              className="rounded px-2 py-1 text-sm text-red-700 hover:bg-red-50"
              aria-label={`Remove ${item.label}`}
            >
              Remove
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function AddForm({ location, parentId, label }: { location: string; parentId?: string; label: string }) {
  return (
    <form action={addNavItem} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="location" value={location} />
      {parentId && <input type="hidden" name="parentId" value={parentId} />}
      <label className="text-xs font-medium text-muted">
        {label}
        <input
          name="label"
          required
          placeholder="Label"
          className="mt-1 block w-40 rounded border border-gray-300 px-2 py-1 text-sm text-ink"
        />
      </label>
      <label className="text-xs font-medium text-muted">
        URL
        <input
          name="url"
          placeholder="/path"
          className="mt-1 block w-48 rounded border border-gray-300 px-2 py-1 font-mono text-sm text-ink"
        />
      </label>
      <button
        type="submit"
        className="rounded-full border border-primary-700 px-3 py-1 text-sm font-semibold text-primary-800"
      >
        Add
      </button>
    </form>
  );
}

/** FR-108: manage the main navigation (one nesting level), footer quick links and legal links. */
export default async function NavigationPage({ searchParams }: PageProps<"/admin/navigation">) {
  const user = await requirePermission("read", "site");
  const editable = can(user, "update", "site");
  const sp = await searchParams;
  const [items, pages] = await Promise.all([
    db.navigationItem.findMany({ orderBy: { displayOrder: "asc" } }),
    db.page.findMany({
      where: { status: { not: "ARCHIVED" } },
      select: { id: true, title: true },
      orderBy: { title: "asc" },
    }),
  ]);
  const top = items.filter((i) => i.location === "HEADER" && !i.parentId);
  const list = (loc: string) => items.filter((i) => i.location === loc);
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-primary-900">Navigation &amp; footer</h1>
        <p className="text-sm text-muted">
          Changes appear on the website immediately. Social links are managed under Site → Social links.
        </p>
      </div>
      {typeof sp.ok === "string" && (
        <p role="status" className="rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-900">
          {sp.ok}
        </p>
      )}
      {typeof sp.error === "string" && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {sp.error === "permission" ? "You do not have permission." : sp.error}
        </p>
      )}

      <section aria-labelledby="main-nav" className="space-y-3">
        <h2 id="main-nav" className="text-lg font-semibold text-primary-900">
          Main navigation
        </h2>
        {top.map((item, i) => {
          const children = items.filter((c) => c.parentId === item.id);
          return (
            <div key={item.id} className="space-y-2 rounded-xl bg-gray-100 p-3">
              <ItemRow
                item={item}
                pages={pages}
                editable={editable}
                first={i === 0}
                last={i === top.length - 1}
              />
              <div className="ml-6 space-y-2 border-l-2 border-primary-200 pl-4">
                {children.map((c, j) => (
                  <ItemRow
                    key={c.id}
                    item={c}
                    pages={pages}
                    editable={editable}
                    first={j === 0}
                    last={j === children.length - 1}
                  />
                ))}
                {editable && (
                  <AddForm location="HEADER" parentId={item.id} label={`Add link under ${item.label}`} />
                )}
              </div>
            </div>
          );
        })}
        {editable && <AddForm location="HEADER" label="Add top-level item" />}
      </section>

      {(["FOOTER_QUICK", "FOOTER_LEGAL"] as const).map((loc) => (
        <section key={loc} aria-labelledby={loc} className="space-y-2">
          <h2 id={loc} className="text-lg font-semibold text-primary-900">
            {loc === "FOOTER_QUICK" ? "Footer quick links" : "Footer legal links"}
          </h2>
          {list(loc).map((item, i, arr) => (
            <ItemRow
              key={item.id}
              item={item}
              pages={pages}
              editable={editable}
              first={i === 0}
              last={i === arr.length - 1}
            />
          ))}
          {editable && <AddForm location={loc} label="Add link" />}
        </section>
      ))}
    </div>
  );
}
