import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { PeopleGrid } from "@/components/templates/PeopleGrid";
import { listPeople } from "@/lib/data/media";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Our People",
  description: "The team that makes our work happen.",
  path: "/about/our-people",
});

/** FR-051: profiles grouped by type and sorted by display order. */
export default async function Page() {
  const people = await listPeople("STAFF");
  return (
    <>
      <PageHero
        title="Our People"
        summary="The team that makes our work happen."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "About", href: "/about" },
          { label: "Our People" },
        ]}
      />
      <Container className="py-12">
        <PeopleGrid people={people} />
      </Container>
    </>
  );
}
