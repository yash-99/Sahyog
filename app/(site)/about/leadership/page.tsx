import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { PeopleGrid } from "@/components/templates/PeopleGrid";
import { listPeople } from "@/lib/data/media";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Leadership",
  description: "The people who guide Sahyog Vikas Foundation.",
  path: "/about/leadership",
});

/** FR-051: profiles grouped by type and sorted by display order. */
export default async function Page() {
  const people = await listPeople("LEADERSHIP");
  return (
    <>
      <PageHero
        title="Leadership"
        summary="The people who guide Sahyog Vikas Foundation."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "About", href: "/about" },
          { label: "Leadership" },
        ]}
      />
      <Container className="py-12">
        <PeopleGrid people={people} />
      </Container>
    </>
  );
}
