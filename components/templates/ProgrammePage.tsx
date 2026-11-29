import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { PageHero } from "@/components/templates/PageHero";
import { formatDate, formatNumber } from "@/lib/format";
import type { Programme } from "@/lib/types/content";

export interface RelatedStory {
  slug: string;
  title: string;
  excerpt: string;
  image?: { src: string; alt: string } | null;
}

/**
 * ProgrammePage template (FR-020 to FR-023): summary, hero, body, key statistics,
 * sub-programmes, related stories and a call to action linking to Get Involved.
 */
export function ProgrammePage({
  programme,
  relatedStories = [],
}: {
  programme: Programme;
  relatedStories?: RelatedStory[];
}) {
  const { name, summary, heroImage, body, stats, subProgrammes } = programme;
  return (
    <article>
      <PageHero
        title={name}
        summary={summary}
        image={heroImage}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Our Work", href: "/our-work" },
          { label: name },
        ]}
      />

      {stats.length > 0 && (
        <section aria-labelledby="programme-stats" className="border-b border-gray-100 bg-primary-50">
          <Container className="py-8">
            <h2 id="programme-stats" className="sr-only">
              Key statistics
            </h2>
            <dl className="flex flex-wrap gap-x-12 gap-y-6">
              {stats.map((s) => (
                <div key={s.key} className="flex flex-col-reverse">
                  <dt className="text-sm font-medium text-muted">{s.label}</dt>
                  <dd className="text-4xl font-extrabold text-primary-800">
                    {formatNumber(s.value)}
                    {s.suffix}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-muted">Figures updated on {formatDate(stats[0].updatedAt)}</p>
          </Container>
        </section>
      )}

      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <RichTextContent content={body} />
        </div>
      </Container>

      {subProgrammes.length > 0 && (
        <section aria-labelledby="initiatives-heading" className="bg-gray-50 py-14">
          <Container>
            <h2 id="initiatives-heading" className="text-3xl font-bold text-primary-900">
              Key initiatives
            </h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {subProgrammes.map((sp) => (
                <li
                  key={sp.slug}
                  id={sp.slug}
                  className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm"
                >
                  {sp.image && (
                    <div className="relative aspect-[4/3] bg-primary-50">
                      <Image
                        src={sp.image.src}
                        alt={sp.image.alt}
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="font-semibold text-primary-900">{sp.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted">{sp.summary}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {relatedStories.length > 0 && (
        <section aria-labelledby="related-heading" className="py-14">
          <Container>
            <h2 id="related-heading" className="text-3xl font-bold text-primary-900">
              Stories of change
            </h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-3">
              {relatedStories.map((st) => (
                <li key={st.slug} className="rounded-2xl border border-gray-100 p-6 shadow-sm">
                  <h3 className="font-semibold text-primary-900">
                    <Link href={`/stories/${st.slug}`} className="hover:underline">
                      {st.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-muted">{st.excerpt}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <section aria-labelledby="programme-cta" className="bg-blush-50 py-14">
        <Container className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 id="programme-cta" className="text-2xl font-bold text-primary-900">
              Support our {name.toLowerCase()} work
            </h2>
            <p className="mt-2 text-muted">
              Partner with us through CSR, volunteer your time, or donate resources.
            </p>
          </div>
          <ButtonLink href="/get-involved" variant="primary">
            Get involved
          </ButtonLink>
        </Container>
      </section>
    </article>
  );
}
