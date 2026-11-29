import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { PeopleGrid } from "@/components/templates/PeopleGrid";
import { listPeople } from "@/lib/data/media";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Advisors",
  description: "Experts who advise our programmes.",
  path: "/about/advisors",
});

/** FR-051: profiles grouped by type and sorted by display order. */
export default async function Page() {
  const people = await listPeople("ADVISOR");
  return (
    <>
      <PageHero
        title="Advisors"
        summary="Experts who advise our programmes."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "About", href: "/about" },
          { label: "Advisors" },
        ]}
      />
      <Container className="py-12">
        <PeopleGrid people={people} />
      </Container>
    </>
  );
}
