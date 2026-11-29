import type { Metadata } from "next";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { ImpactCounter } from "@/components/home/ImpactCounter";
import { ProgrammeCards } from "@/components/home/ProgrammeCards";
import { FeaturedCampaigns } from "@/components/home/FeaturedCampaigns";
import { Accreditations } from "@/components/home/Accreditations";
import { PartnerWall } from "@/components/home/PartnerWall";
import { SdgRow } from "@/components/home/SdgRow";
import { GovernmentSchemes } from "@/components/home/GovernmentSchemes";
import { GetInvolvedBand } from "@/components/home/GetInvolvedBand";
import { getHomepage, type HomepageSectionKey } from "@/lib/data/homepage";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { JsonLd } from "@/components/ui/JsonLd";
import { getSiteChrome } from "@/lib/data/site";
import { ngoJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Sahyog Vikas Foundation | Empowering Communities for a Better Tomorrow",
    description:
      "Non-profit established in 2011 working on education, health, water conservation, environment, infrastructure and community development.",
    path: "/",
    image: "/images/org/programmes/infrastructure-development/anganwadi-development.jpg",
  }),
  title: { absolute: "Sahyog Vikas Foundation | Empowering Communities for a Better Tomorrow" },
};

export default async function HomePage() {
  const [data, { org }] = await Promise.all([getHomepage(), getSiteChrome()]);

  const render: Record<HomepageSectionKey, () => React.ReactNode> = {
    hero: () => <HeroCarousel slides={data.heroSlides} />,
    impact: () => <ImpactCounter stats={data.stats} />,
    programmes: () => <ProgrammeCards programmes={data.programmes} />,
    campaigns: () => <FeaturedCampaigns campaigns={data.featuredCampaigns} />,
    accreditations: () => <Accreditations items={data.accreditations} />,
    partners: () => <PartnerWall partners={data.partners} marquee={siteConfig.features.partnerMarquee} />,
    sdgs: () => <SdgRow goals={data.sdgGoals} />,
    schemes: () => <GovernmentSchemes schemes={data.governmentSchemes} />,
    "get-involved": () => <GetInvolvedBand ways={data.waysToPartner} />,
  };

  return (
    <>
      <JsonLd data={ngoJsonLd(org)} />
      <h1 className="sr-only">Sahyog Vikas Foundation: empowering communities for a better tomorrow</h1>
      {data.sections
        .filter((s) => s.enabled)
        .map((s) => (
          <div key={s.key} data-section={s.key}>
            {render[s.key]()}
          </div>
        ))}
    </>
  );
}
