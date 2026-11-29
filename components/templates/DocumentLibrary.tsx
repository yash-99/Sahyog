import { Icon } from "@/components/ui/Icon";
import { formatBytes } from "@/lib/upload";
import type { listDocumentsByYear } from "@/lib/data/media";

/** Documents grouped by year and category, each with file size and format (FR-045, FR-053). */
export function DocumentLibrary({ groups }: { groups: Awaited<ReturnType<typeof listDocumentsByYear>> }) {
  if (groups.length === 0) return <p className="text-muted">No documents published yet.</p>;
  return (
    <div className="space-y-10">
      {groups.map((g) => (
        <section key={g.year} aria-labelledby={`docs-${g.year}`}>
          <h2 id={`docs-${g.year}`} className="text-2xl font-bold text-primary-900">
            {g.year}
          </h2>
          {g.categories.map((c) => (
            <div key={c.category} className="mt-4">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">{c.label}</h3>
              <ul className="mt-2 divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white">
                {c.items.map((d) => (
                  <li
                    key={d.id}
                    className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-medium text-ink">{d.title}</p>
                      {d.description && <p className="text-sm text-muted">{d.description}</p>}
                    </div>
                    {d.href ? (
                      <a
                        href={d.href}
                        className="inline-flex shrink-0 items-center gap-2 rounded-full border border-primary-700 px-4 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50"
                      >
                        <Icon name="download" className="h-4 w-4" />
                        Download<span className="sr-only"> {d.title},</span> {d.format}
                        {d.size ? `, ${formatBytes(d.size)}` : ""}
                      </a>
                    ) : (
                      <span className="text-sm text-muted">File coming soon</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
