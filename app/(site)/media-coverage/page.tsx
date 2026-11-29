import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { listCoverageByYear } from "@/lib/data/media";
import { formatDate } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Media coverage",
  description: "News coverage of Sahyog Vikas Foundation's work.",
  path: "/media-coverage",
});

/** Media coverage grouped by year (FR-043). External links open in a new tab with rel="noopener noreferrer". */
export default async function CoveragePage() {
  const groups = await listCoverageByYear();
  return (
    <>
      <PageHero
        title="Media coverage"
        summary="What the press says about our work."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Media Centre" }, { label: "Media coverage" }]}
      />
      <Container className="max-w-4xl space-y-10 py-12">
        {groups.length === 0 && <p className="text-muted">No coverage yet.</p>}
        {groups.map((g) => (
          <section key={g.year} aria-labelledby={`y-${g.year}`}>
            <h2 id={`y-${g.year}`} className="text-2xl font-bold text-primary-900">
              {g.year}
            </h2>
            <ul className="mt-4 divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white">
              {g.items.map((c) => (
                <li key={c.id} className="p-5">
                  <ExternalLink
                    href={c.url}
                    className="text-lg font-semibold text-primary-800 underline-offset-2 hover:underline"
                  >
                    {c.title}
                  </ExternalLink>
                  <p className="mt-1 text-sm text-muted">
                    {c.sourceName} ·{" "}
                    <time dateTime={c.coverageDate.toISOString()}>{formatDate(c.coverageDate)}</time>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Container>
    </>
  );
}
