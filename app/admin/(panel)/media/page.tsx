import Link from "next/link";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { requirePermission } from "@/lib/session";
import { formatBytes } from "@/lib/upload";
import { UploadButton } from "@/components/admin/UploadButton";
import { updateAlt } from "./actions";

export const metadata = { title: "Media library" };

export default async function MediaPage({ searchParams }: PageProps<"/admin/media">) {
  const user = await requirePermission("read", "content");
  const editable = can(user, "update", "content");
  const sp = await searchParams;
  const missing = sp.missing === "1";
  const assets = await db.asset.findMany({
    where: missing ? { alt: "" } : {},
    orderBy: { createdAt: "desc" },
    take: 120,
  });
  const missingCount = await db.asset.count({ where: { alt: "" } });
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-900">Media library</h1>
          <p className="text-sm text-muted">
            Images are resized and converted to WebP on upload. Every image needs alt text before content
            using it can be published.
          </p>
        </div>
        <Link
          href={missing ? "/admin/media" : "/admin/media?missing=1"}
          className="text-sm font-medium text-primary-700 hover:underline"
        >
          {missing ? "Show all" : `Show images missing alt text (${missingCount})`}
        </Link>
      </div>
      {sp.ok && (
        <p role="status" className="rounded-lg bg-primary-50 px-4 py-3 text-sm text-primary-900">
          Alt text saved.
        </p>
      )}
      {can(user, "create", "content") && <UploadButton />}
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {assets.map((a) => (
          <li key={a.id} className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.url} alt="" className="aspect-[4/3] w-full object-cover" loading="lazy" />
            <form action={updateAlt.bind(null, a.id)} className="space-y-2 p-3">
              {missing && <input type="hidden" name="missing" value="1" />}
              <label className="block text-xs font-medium text-muted">
                Alt text {!a.alt && <span className="font-semibold text-amber-700">(missing)</span>}
                <input
                  name="alt"
                  defaultValue={a.alt}
                  disabled={!editable}
                  className="mt-1 block w-full rounded border border-gray-300 px-2 py-1 text-sm text-ink"
                />
              </label>
              <p className="text-xs text-muted">
                {a.filename} {a.sizeBytes ? `· ${formatBytes(a.sizeBytes)}` : ""}{" "}
                {a.width ? `· ${a.width}×${a.height}` : ""}
              </p>
              {editable && (
                <button
                  type="submit"
                  className="rounded-full border border-gray-300 px-3 py-1 text-xs font-semibold"
                >
                  Save alt text
                </button>
              )}
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
