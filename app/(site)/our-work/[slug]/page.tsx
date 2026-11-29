import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ProgrammePage } from "@/components/templates/ProgrammePage";
import { getProgramme, relatedStories } from "@/lib/data/programmes";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/our-work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const programme = await getProgramme(slug);
  if (!programme) return {};
  return buildMetadata({
    title: programme.seo?.metaTitle ?? programme.name,
    description: programme.seo?.metaDescription ?? programme.summary,
    path: `/our-work/${slug}`,
    image: programme.seo?.ogImage ?? programme.heroImage.src,
  });
}

/** Programme detail (FR-020 to FR-023). Only PUBLISHED programmes are public. */
export default async function ProgrammeDetailPage({ params }: PageProps<"/our-work/[slug]">) {
  const { slug } = await params;
  const programme = await getProgramme(slug);
  if (!programme) notFound();
  // Sub-programmes are shown on their parent page (FR-022).
  if (programme.parent) permanentRedirect(`/our-work/${programme.parent.slug}#${slug}`);
  const stories = await relatedStories(slug);
  return <ProgrammePage programme={programme} relatedStories={stories} />;
}
