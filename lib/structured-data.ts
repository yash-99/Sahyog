/**
 * Structured data (BRD 10.4, Prompt 7.1), following Google's rich result guidelines:
 * - NGO (an Organization subtype) on the homepage: name, url, logo, address, contactPoint, foundingDate.
 * - Article on stories and blog posts: headline, image, datePublished, dateModified, author.
 * - Event: name, startDate, location (Place + address), eventStatus, eventAttendanceMode.
 * - JobPosting: title, description, datePosted, validThrough, employmentType, hiringOrganization, jobLocation.
 */
import { siteConfig } from "@/lib/site-config";
import { renderPlainText } from "@/lib/text";
import type { RichText } from "@/lib/types/content";

const abs = (path: string) => (path.startsWith("http") ? path : `${siteConfig.url}${path}`);
const ORG_NAME = "Sahyog Vikas Foundation";

export function ngoJsonLd(org: {
  name: string;
  about: string;
  logo: { src: string };
  address: { lines: readonly string[]; postalCode: string | null };
  phone: { tel: string };
  email: string;
  established: number;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: org.name,
    url: siteConfig.url,
    logo: abs(org.logo.src),
    description: org.about,
    foundingDate: String(org.established),
    email: org.email,
    telephone: org.phone.tel,
    address: {
      "@type": "PostalAddress",
      streetAddress: org.address.lines.slice(0, 3).join(", "),
      addressLocality: "Vaghodia",
      addressRegion: "Gujarat",
      ...(org.address.postalCode ? { postalCode: org.address.postalCode } : {}),
      addressCountry: "IN",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        telephone: org.phone.tel,
        email: org.email,
        areaServed: "IN",
        availableLanguage: ["en", "hi", "gu"],
      },
    ],
  };
}

export function articleJsonLd(a: {
  title: string;
  path: string;
  image?: { src: string } | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  author?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title.slice(0, 110),
    mainEntityOfPage: abs(a.path),
    ...(a.image ? { image: [abs(a.image.src)] } : {}),
    ...(a.publishedAt ? { datePublished: a.publishedAt } : {}),
    ...(a.updatedAt ? { dateModified: a.updatedAt } : {}),
    author: a.author
      ? { "@type": "Person", name: a.author }
      : { "@type": "Organization", name: ORG_NAME, url: siteConfig.url },
    publisher: {
      "@type": "Organization",
      name: ORG_NAME,
      logo: { "@type": "ImageObject", url: abs("/images/org/brand/logo.png") },
    },
  };
}

export function eventJsonLd(e: {
  title: string;
  slug: string;
  startsAt: string;
  endsAt: string | null;
  venue: string;
  description: RichText;
  image?: { src: string } | null;
  registrationUrl?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    startDate: e.startsAt,
    ...(e.endsAt ? { endDate: e.endsAt } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: e.venue,
      address: { "@type": "PostalAddress", streetAddress: e.venue, addressCountry: "IN" },
    },
    description: renderPlainText(e.description).slice(0, 300),
    ...(e.image ? { image: [abs(e.image.src)] } : {}),
    organizer: { "@type": "Organization", name: ORG_NAME, url: siteConfig.url },
    url: abs(`/events/${e.slug}`),
    ...(e.registrationUrl
      ? {
          offers: {
            "@type": "Offer",
            url: e.registrationUrl,
            price: "0",
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
          },
        }
      : {}),
  };
}

const EMPLOYMENT: Record<string, string> = {
  FULL_TIME: "FULL_TIME",
  PART_TIME: "PART_TIME",
  INTERNSHIP: "INTERN",
  VOLUNTEER: "VOLUNTEER",
  CONTRACT: "CONTRACTOR",
};

export function jobPostingJsonLd(j: {
  title: string;
  slug: string;
  location: string;
  type: string;
  description: RichText;
  closingDate: string | null;
  publishedAt: string | null;
}) {
  const [locality, region] = j.location.split(",").map((s) => s.trim());
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: j.title,
    description: renderPlainText(j.description) || j.title,
    datePosted: j.publishedAt ?? new Date().toISOString(),
    ...(j.closingDate ? { validThrough: j.closingDate } : {}),
    employmentType: EMPLOYMENT[j.type] ?? "OTHER",
    hiringOrganization: {
      "@type": "Organization",
      name: ORG_NAME,
      sameAs: siteConfig.url,
      logo: abs("/images/org/brand/logo.png"),
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: locality,
        addressRegion: region ?? "Gujarat",
        addressCountry: "IN",
      },
    },
    url: abs(`/careers#${j.slug}`),
  };
}
