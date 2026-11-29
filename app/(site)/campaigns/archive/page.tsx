import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { CampaignList } from "@/components/templates/CampaignList";
import { listArchivedCampaigns } from "@/lib/data/campaigns";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Campaign archive",
  description: "Past campaigns by Sahyog Vikas Foundation.",
  path: "/campaigns/archive",
});

/** Ended campaigns remain accessible here (FR-031). */
export default async function CampaignArchivePage() {
  const campaigns = await listArchivedCampaigns();
  return (
    <>
      <PageHero
        title="Campaign archive"
        summary="Campaigns that have ended."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Campaigns", href: "/campaigns" },
          { label: "Archive" },
        ]}
      />
      <Container className="py-12">
        <CampaignList campaigns={campaigns} empty="No past campaigns yet." />
      </Container>
    </>
  );
}
