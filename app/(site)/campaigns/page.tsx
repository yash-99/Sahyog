import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { CampaignList } from "@/components/templates/CampaignList";
import { listCurrentCampaigns } from "@/lib/data/campaigns";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Campaigns",
  description: "Current campaigns by Sahyog Vikas Foundation.",
  path: "/campaigns",
});

export default async function CampaignsPage() {
  const campaigns = await listCurrentCampaigns();
  return (
    <>
      <PageHero
        title="Campaigns"
        summary="Time-bound appeals where your support makes an immediate difference."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Campaigns" }]}
      />
      <Container className="py-12">
        <CampaignList campaigns={campaigns} empty="There are no running campaigns right now." />
        <p className="mt-10">
          <Link href="/campaigns/archive" className="font-semibold text-primary-700 underline">
            See past campaigns
          </Link>
        </p>
      </Container>
    </>
  );
}
