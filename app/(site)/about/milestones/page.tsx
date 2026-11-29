import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { listMilestones } from "@/lib/data/media";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Milestones",
  description: "Key moments in Sahyog Vikas Foundation's journey.",
  path: "/about/milestones",
});

/** Milestones timeline, most recent first (FR-047). */
export default async function MilestonesPage() {
  const items = await listMilestones();
  return (
    <>
      <PageHero
        title="Milestones"
        summary="Our journey since 2011."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "About", href: "/about" },
          { label: "Milestones" },
        ]}
      />
      <Container className="max-w-3xl py-12">
        <ol className="relative border-l-2 border-primary-200 pl-8">
          {items.map((m) => (
            <li key={m.id} className="mb-10 last:mb-0">
              <span
                className="absolute -left-[11px] mt-1.5 h-5 w-5 rounded-full border-4 border-white bg-primary-700"
                aria-hidden="true"
              />
              <p className="text-sm font-bold text-accent-700">{m.year}</p>
              <h2 className="text-xl font-bold text-primary-900">{m.title}</h2>
              {m.description && <p className="mt-1 text-muted">{m.description}</p>}
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
