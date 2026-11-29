import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { DocumentLibrary } from "@/components/templates/DocumentLibrary";
import { listDocumentsByYear } from "@/lib/data/media";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Annual reports and newsletters",
  description: "Download annual reports, newsletters, policies and financial statements.",
  path: "/resources",
});

/** Resource Centre: document library grouped by year and category (FR-045). */
export default async function ResourcesPage() {
  return (
    <>
      <PageHero
        title="Resource Centre"
        summary="Annual reports, newsletters, policies and financial statements."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Resource Centre" }]}
      />
      <Container className="max-w-4xl py-12">
        <DocumentLibrary groups={await listDocumentsByYear()} />
      </Container>
    </>
  );
}
