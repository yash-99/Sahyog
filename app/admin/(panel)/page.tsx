import Link from "next/link";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { requireAdmin } from "@/lib/session";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";

export const metadata = { title: "Dashboard" };

/** Dashboard (FR-107): recent form submissions and published content counts. */
export default async function Dashboard() {
  const user = await requireAdmin();
  const published = { status: "PUBLISHED" as const };
  const [programmes, campaigns, stories, posts, documents, events] = await Promise.all([
    db.programme.count({ where: { ...published, parentId: null } }),
    db.campaign.count({ where: published }),
    db.story.count({ where: published }),
    db.blogPost.count({ where: published }),
    db.document.count({ where: published }),
    db.event.count({ where: published }),
  ]);
  const drafts =
    (await db.story.count({ where: { status: "DRAFT" } })) +
    (await db.blogPost.count({ where: { status: "DRAFT" } }));
  const canSeeSubmissions = can(user, "read", "submission");
  const submissions = canSeeSubmissions
    ? await db.formSubmission.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        select: { id: true, formType: true, status: true, createdAt: true },
      })
    : [];
  const newCount = canSeeSubmissions ? await db.formSubmission.count({ where: { status: "NEW" } }) : 0;

  const cards = [
    { label: "Programmes", value: programmes, href: "/admin/content/programmes" },
    { label: "Campaigns", value: campaigns, href: "/admin/content/campaigns" },
    { label: "Stories", value: stories, href: "/admin/content/stories" },
    { label: "Blog posts", value: posts, href: "/admin/content/blog" },
    { label: "Documents", value: documents, href: "/admin/content/documents" },
    { label: "Events", value: events, href: "/admin/content/events" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-primary-900">Welcome, {user.name}</h1>
        <p className="mt-1 text-muted">
          Published content at a glance. {drafts > 0 && `${drafts} stories or posts are in draft.`}
        </p>
      </div>
      <section aria-labelledby="counts">
        <h2 id="counts" className="sr-only">
          Published content counts
        </h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {cards.map((c) => (
            <li key={c.label}>
              <Link
                href={c.href}
                className="block rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100 hover:ring-primary-300"
              >
                <p className="text-3xl font-bold text-primary-800">{c.value}</p>
                <p className="mt-1 text-sm text-muted">{c.label} published</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {canSeeSubmissions && (
        <section aria-labelledby="recent" className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center justify-between">
            <h2 id="recent" className="text-lg font-semibold text-primary-900">
              Recent form submissions{" "}
              {newCount > 0 && (
                <span className="ml-2 rounded-full bg-sky-100 px-2 py-0.5 text-sm text-sky-900">
                  {newCount} new
                </span>
              )}
            </h2>
            <Link href="/admin/submissions" className="text-sm font-medium text-primary-700 hover:underline">
              View all
            </Link>
          </div>
          {submissions.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No submissions yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-gray-100">
              {submissions.map((s) => (
                <li key={s.id} className="flex items-center justify-between py-3 text-sm">
                  <Link
                    href={`/admin/submissions/${s.id}`}
                    className="font-medium text-primary-800 hover:underline"
                  >
                    {s.formType.charAt(0) + s.formType.slice(1).toLowerCase()} #{s.id.slice(-6)}
                  </Link>
                  <span className="flex items-center gap-3 text-muted">
                    {formatDate(s.createdAt)} <StatusBadge status={s.status} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
