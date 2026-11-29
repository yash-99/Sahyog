import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatDate } from "@/lib/format";
import type { Campaign } from "@/lib/types/content";

/** Featured campaigns on the homepage (FR-033). At most two are featured at a time. */
export function FeaturedCampaigns({ campaigns }: { campaigns: Campaign[] }) {
  if (campaigns.length === 0) return null;
  return (
    <section aria-labelledby="campaigns-heading" className="bg-gray-50 py-16">
      <Container>
        <SectionHeading id="campaigns-heading" eyebrow="Campaigns" title="Current campaigns" />
        <ul className="grid gap-6 md:grid-cols-2">
          {campaigns.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/campaigns/${c.slug}`}
                className="group grid h-full overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-lg sm:grid-cols-[2fr_3fr]"
              >
                <div className="relative aspect-[4/3] bg-primary-50 sm:aspect-auto">
                  {c.image && (
                    <Image
                      src={c.image.src}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 20vw, 100vw"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="p-6">
                  <p className="text-xs font-medium uppercase tracking-wide text-accent-700">
                    Until <time dateTime={c.endDate}>{formatDate(c.endDate)}</time>
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-primary-900 group-hover:underline">{c.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{c.description}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
