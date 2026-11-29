import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { ProgrammeCards } from "@/components/home/ProgrammeCards";
import { listProgrammes } from "@/lib/data/programmes";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Our Work",
  description:
    "Seven thrust areas: education, health, water conservation, waste management, environment, infrastructure and community development.",
  path: "/our-work",
});

export default async function OurWorkPage() {
  const programmes = await listProgrammes();
  return (
    <>
      <PageHero
        title="Our Work"
        summary="Seven connected thrust areas that together improve the quality of life in rural communities."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Our Work" }]}
      />
      <ProgrammeCards programmes={programmes} headingLevel="none" />
    </>
  );
}
