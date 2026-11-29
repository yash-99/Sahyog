import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { MapEmbed } from "@/components/ui/MapEmbed";
import { listLocations } from "@/lib/data/media";
import { db } from "@/lib/db";
import { formatNumber } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = buildMetadata({
  title: "Reach and presence",
  description: "States and districts where Sahyog Vikas Foundation works.",
  path: "/about/reach",
});

/** Reach and presence (FR-052): states and districts, optional map behind a feature flag. */
export default async function ReachPage() {
  const [states, stats] = await Promise.all([
    listLocations(),
    db.statistic.findMany({ where: { showOnHomepage: true }, orderBy: { displayOrder: "asc" } }),
  ]);
  return (
    <>
      <PageHero
        title="Reach and presence"
        summary="From our office in Vadodara district, our work reaches communities in five states."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About", href: "/about" }, { label: "Reach" }]}
      />
      <Container className="grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <dl className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.id} className="flex flex-col-reverse rounded-xl bg-primary-50 p-4 text-center">
                <dt className="text-sm text-muted">{s.label}</dt>
                <dd className="text-3xl font-extrabold text-primary-800">
                  {formatNumber(s.value)}
                  {s.suffix}
                </dd>
              </div>
            ))}
          </dl>
          <ul className="space-y-4">
            {states.map((s) => (
              <li key={s.state} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-bold text-primary-900">{s.state}</h2>
                <ul className="mt-2 space-y-1 text-sm text-muted">
                  {s.districts.map((d) => (
                    <li key={d.id}>
                      {d.district ? (
                        <>
                          <span className="font-medium text-ink">{d.district}</span>
                          {d.description ? `: ${d.description}` : ""}
                        </>
                      ) : (
                        d.description
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
        <aside>
          <MapEmbed
            query="Vaghodia, Vadodara, Gujarat"
            enabled={siteConfig.features.reachMap}
            title="Map of our head office region"
          />
        </aside>
      </Container>
    </>
  );
}
