/**
 * Organisation details: single source of truth (FR-005, FR-084).
 * Source: docs/ShayogDetails.pdf (organisation profile). Items marked TODO were not in the profile
 * and must be confirmed by the organisation before launch.
 */
export const organization = {
  name: "Sahyog Vikas Foundation",
  shortName: "Sahyog",
  tagline: "Empowering Communities for a Better Tomorrow",
  established: 2011,
  about:
    "Established in 2011, Sahyog Vikas Foundation is a dedicated non-profit organization committed to fostering social upliftment and improving the quality of life in Gujarat. Over the years, we have spearheaded a range of impactful initiatives aimed at addressing the critical needs of education, community development, and sustainable growth.",
  logo: { src: "/images/org/brand/logo.png", alt: "Sahyog Vikas Foundation logo" },
  address: {
    lines: [
      "139 Prime City, Timbi Road",
      "Opp. Amicus School Road, at Hanuman Pura",
      "Post Anakhol, Ta: Vaghodia",
      "Dist.: Vadodara, Gujarat",
    ],
    // TODO(org): confirm the PIN code. It is not in the organisation profile.
    postalCode: null as string | null,
    country: "India",
  },
  phone: { display: "+91 87589 88711", tel: "+918758988711" },
  email: "sahyogvikashfoundation2011@gmail.com",
  presence: ["Gujarat", "Bihar", "Uttar Pradesh", "Maharashtra", "West Bengal"],
  // FR-006: off until the organisation confirms the WhatsApp number.
  whatsapp: { enabled: false, number: "918758988711" },
  // TODO(org): social media profiles were not in the organisation profile. Empty = hidden.
  social: [] as { platform: string; label: string; url: string }[],
} as const;

export type Organization = typeof organization;

export function fullAddress(org: Organization = organization): string {
  return [...org.address.lines, org.address.postalCode, org.address.country].filter(Boolean).join(", ");
}
