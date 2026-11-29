import type { Campaign } from "@/lib/types/content";
import { doc, p } from "@/lib/richtext-builders";

/**
 * Campaigns (FR-030 to FR-033).
 * TODO(org): the organisation profile lists no specific campaigns. This is a SAMPLE campaign built on the
 * "Day Celebrations" initiative so the campaign template can be reviewed. Replace before launch.
 */
export const campaigns: Campaign[] = [
  {
    slug: "plant-a-tree-for-halol",
    title: "Plant a Tree for Halol (sample campaign)",
    description:
      "A sample campaign page based on the Hariyaru Halol plantation programme. Replace with a real campaign before launch.",
    story: doc(
      p(
        "Placeholder text: this sample campaign shows how a time-bound appeal appears on the site. The Hariyaru Halol Programme is a community-driven plantation initiative that enhances greenery and environmental awareness.",
      ),
      p(
        "Placeholder text: describe the campaign goal, how supporters can help, and what the campaign will achieve.",
      ),
    ),
    image: {
      src: "/images/org/programmes/environment-conservation/hariyaru-halol.jpg",
      alt: "Community members planting a sapling",
    },
    videoUrl: null,
    startDate: "2026-11-01",
    endDate: "2027-01-31",
    featured: true,
    programme: { slug: "environment-conservation", name: "Environment Conservation" },
  },
];

export const campaignBySlug = (slug: string) => campaigns.find((c) => c.slug === slug);
