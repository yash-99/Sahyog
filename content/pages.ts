import type { ImageRef, RichText, Seo } from "@/lib/types/content";
import { bold, doc, h2, p, ul } from "@/lib/richtext-builders";

/** Editable long-form pages (FR-050, FR-054, FR-090, FR-092). Source for About: docs/ShayogDetails.pdf. */
export interface PageContent {
  slug: string;
  title: string;
  summary?: string;
  heroImage?: ImageRef | null;
  body: RichText;
  seo?: Seo;
  placeholder?: boolean;
}

export const pages: PageContent[] = [
  {
    slug: "about",
    title: "About Us",
    summary: "Empowering communities for a better tomorrow since 2011.",
    heroImage: {
      src: "/images/org/about/women-group.png",
      alt: "Women from the community joining hands at a Sahyog Vikas Foundation programme",
    },
    body: doc(
      h2("Who we are"),
      p(
        "Established in 2011, Sahyog Vikas Foundation is a dedicated non-profit organization committed to fostering social upliftment and improving the quality of life in Gujarat. Over the years, we have spearheaded a range of impactful initiatives aimed at addressing the critical needs of education, community development, and sustainable growth.",
      ),
      h2("Our presence and reach"),
      p(
        "Our work has grown from Gujarat to five states: Gujarat, Bihar, Uttar Pradesh, Maharashtra and West Bengal.",
      ),
      ul(
        [bold("50+ "), "projects executed"],
        [bold("100+ "), "villages impacted"],
        [bold("100+ "), "schools reached"],
        [bold("50+ "), "infrastructure developments"],
      ),
      h2("Our thrust areas"),
      p(
        "We work across seven connected thrust areas: Education, Health, Water Conservation, Waste Management, Environment Conservation, Infrastructure Development and Community Development.",
      ),
      h2("Ways to partner with us"),
      ul(
        [
          bold("Through CSR: "),
          "partner for intensive community engagement projects to achieve the highest social return on investment.",
        ],
        [bold("Through donating resources: "), "support by providing materials, books, or equipment."],
      ),
    ),
    seo: {
      metaTitle: "About Sahyog Vikas Foundation",
      metaDescription:
        "Sahyog Vikas Foundation is a non-profit established in 2011, improving quality of life through education, health, water, environment and community development.",
    },
  },
  {
    slug: "child-rights",
    title: "Child Rights",
    summary: "Our commitment to the rights and wellbeing of every child we work with.",
    placeholder: true,
    body: doc(
      p(
        "Placeholder text: the organisation's statement on child rights and child protection will appear here. Awaiting content from the organisation.",
      ),
    ),
  },
  {
    slug: "civic-driven-change",
    title: "Civic-Driven Change",
    summary: "How communities lead the change in our programmes.",
    placeholder: true,
    body: doc(
      p(
        "Placeholder text: the organisation's approach to community-led, civic-driven change will appear here. Awaiting content from the organisation.",
      ),
    ),
  },
];

export const pageBySlug = (slug: string) => pages.find((pg) => pg.slug === slug);
