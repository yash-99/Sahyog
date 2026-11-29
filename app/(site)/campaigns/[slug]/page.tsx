import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampaignPage } from "@/components/templates/CampaignPage";
import { getCampaign } from "@/lib/data/campaigns";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/campaigns/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const result = await getCampaign(slug);
  if (!result) return {};
  const { campaign } = result;
  return buildMetadata({
    title: campaign.seo?.metaTitle ?? campaign.title,
    description: campaign.seo?.metaDescription ?? campaign.description,
    path: `/campaigns/${slug}`,
    image: campaign.seo?.ogImage ?? campaign.image?.src,
  });
}

export default async function CampaignDetailPage({ params }: PageProps<"/campaigns/[slug]">) {
  const { slug } = await params;
  const result = await getCampaign(slug);
  if (!result) notFound();
  return <CampaignPage campaign={result.campaign} archived={result.ended} />;
}
