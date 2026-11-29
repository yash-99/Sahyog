import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { Pagination } from "@/components/ui/Pagination";
import { listPress } from "@/lib/data/media";
import { formatDate } from "@/lib/format";
import { formatBytes } from "@/lib/upload";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Press releases",
  description: "Press releases from Sahyog Vikas Foundation.",
  path: "/press",
});

/** Press releases (FR-042): title, date, summary and PDF download (published items only). */
export default async function PressPage({ searchParams }: PageProps<"/press">) {
  const data = await listPress({ page: (await searchParams).page });
  return (
    <>
      <PageHero
        title="Press releases"
        summary="Official announcements and statements."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Media Centre" }, { label: "Press releases" }]}
      />
      <Container className="max-w-4xl py-12">
        {data.items.length === 0 && <p className="text-muted">No press releases yet.</p>}
        <ul className="space-y-6">
          {data.items.map((p) => (
            <li key={p.id} id={p.slug} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <p className="text-sm text-accent-700">
                <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
              </p>
              <h2 className="mt-1 text-xl font-bold text-primary-900">{p.title}</h2>
              <p className="mt-2 text-muted">{p.summary}</p>
              {p.pdf && (
                <a
                  href={p.pdf.href}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary-700 px-4 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50"
                >
                  <Icon name="download" className="h-4 w-4" />
                  Download PDF<span className="sr-only">: {p.title}</span>{" "}
                  {p.pdf.size ? `(${formatBytes(p.pdf.size)})` : ""}
                </a>
              )}
            </li>
          ))}
        </ul>
        <Pagination
          page={data.page}
          pageCount={data.pageCount}
          href={(p) => (p === 1 ? "/press" : `/press?page=${p}`)}
        />
      </Container>
    </>
  );
}
