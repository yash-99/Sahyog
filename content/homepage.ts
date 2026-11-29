import type { Accreditation, GovernmentScheme, HeroSlide, Partner, SdgGoal } from "@/lib/types/content";

/** Homepage content (FR-001, FR-008 to FR-011). Phase 2 moves this to the database; this file becomes seed data. */

export const heroSlides: HeroSlide[] = [
  {
    id: "education",
    image: {
      src: "/images/org/programmes/infrastructure-development/anganwadi-development.jpg",
      alt: "Young children learning together in a renovated Anganwadi centre",
    },
    headline: "Empowering communities for a better tomorrow",
    subtext:
      "Since 2011 we have worked across Gujarat and beyond on education, health and sustainable growth.",
    cta: { label: "Explore our work", href: "/our-work" },
  },
  {
    id: "water",
    image: {
      src: "/images/org/programmes/water-conservation/pond-development.jpg",
      alt: "A revived village pond with a paved embankment",
    },
    headline: "Securing water for rural communities",
    subtext: "Rainwater harvesting wells, pond revival and Water ATMs help villages store and save water.",
    cta: { label: "Water conservation", href: "/our-work/water-conservation" },
  },
  {
    id: "environment",
    image: {
      src: "/images/org/programmes/environment-conservation/hariyaru-halol.jpg",
      alt: "Community members planting saplings during the Hariyaru Halol programme",
    },
    headline: "Greener villages, cleaner energy",
    subtext: "From the Hariyaru Halol plantation drive to more than 2,000 solar streetlights.",
    cta: { label: "Environment conservation", href: "/our-work/environment-conservation" },
  },
  {
    id: "partner",
    image: {
      src: "/images/org/programmes/community-development/utility-centres.jpg",
      alt: "Women gathered at a community utility centre",
    },
    headline: "Partner with us through CSR",
    subtext: "Work with us on community projects that deliver the highest social return on investment.",
    cta: { label: "Get involved", href: "/get-involved" },
  },
];

/**
 * FR-008. TODO(org): accreditations and awards were not in the organisation profile.
 * These entries are placeholders and are labelled as such on the site until replaced.
 */
export const accreditations: Accreditation[] = [
  {
    id: "registration",
    title: "Registered non-profit",
    description: "Registration details to be confirmed by the organisation.",
    placeholder: true,
  },
  {
    id: "tax-exemption",
    title: "Tax exemption certificates",
    description: "12A / 80G details to be confirmed by the organisation.",
    placeholder: true,
  },
  {
    id: "csr-registration",
    title: "CSR registration",
    description: "CSR-1 registration details to be confirmed by the organisation.",
    placeholder: true,
  },
];

/**
 * FR-009. Source: docs/ShayogDetails.pdf, "Our Partners".
 * TODO(org): confirm permission to display each partner's logo and add website links.
 */
export const partners: Partner[] = [
  {
    id: "sun-pharma",
    name: "Sun Pharma",
    logo: { src: "/images/org/partners/sun-pharma.png", alt: "Sun Pharma" },
    category: "Corporate",
  },
  {
    id: "rubamin",
    name: "Rubamin Private Limited",
    logo: { src: "/images/org/partners/rubamin.png", alt: "Rubamin Private Limited" },
    category: "Corporate",
  },
  {
    id: "green-way-solar",
    name: "Green Way Solar",
    logo: { src: "/images/org/partners/green-way-solar.png", alt: "Green Way Solar" },
    category: "Corporate",
  },
  {
    id: "windar",
    name: "Windar Renovables",
    logo: { src: "/images/org/partners/windar.png", alt: "Windar Renovables" },
    category: "Corporate",
  },
  {
    id: "ongc",
    name: "ONGC",
    logo: { src: "/images/org/partners/ongc.png", alt: "ONGC" },
    category: "Public sector",
  },
  {
    id: "oil-india",
    name: "Oil India",
    logo: { src: "/images/org/partners/oil-india.png", alt: "Oil India" },
    category: "Public sector",
  },
  {
    id: "aai",
    name: "Airports Authority of India",
    logo: { src: "/images/org/partners/airports-authority-of-india.png", alt: "Airports Authority of India" },
    category: "Public sector",
  },
];

/**
 * FR-010. Suggested mapping of the organisation's thrust areas to the UN SDGs.
 * TODO(org): confirm. Official SDG icons are not copied; tiles use the SDG number, name and colour.
 */
export const sdgGoals: SdgGoal[] = [
  {
    number: 3,
    title: "Good Health and Well-being",
    color: "#4C9F38",
    relatedTo: "Health camps, nutrition, TB support",
  },
  {
    number: 4,
    title: "Quality Education",
    color: "#C5192D",
    relatedTo: "Svanubhav, Nipun, Luxyavedh, Bal Kalarav",
  },
  {
    number: 6,
    title: "Clean Water and Sanitation",
    color: "#26BDE2",
    relatedTo: "Rainwater harvesting, ponds, drainage",
  },
  {
    number: 7,
    title: "Affordable and Clean Energy",
    color: "#FCC30B",
    relatedTo: "2,000+ solar streetlights",
  },
  {
    number: 11,
    title: "Sustainable Cities and Communities",
    color: "#FD9D24",
    relatedTo: "Utility and SPACE centres",
  },
  {
    number: 12,
    title: "Responsible Consumption and Production",
    color: "#BF8B2E",
    relatedTo: "Plastic waste management",
  },
  { number: 13, title: "Climate Action", color: "#3F7E44", relatedTo: "Plantation and awareness drives" },
];

/**
 * FR-011. Suggested alignment of initiatives with government schemes.
 * TODO(org): confirm which schemes the organisation formally works with.
 */
export const governmentSchemes: GovernmentScheme[] = [
  {
    id: "nipun-bharat",
    name: "NIPUN Bharat Mission",
    alignment: "Foundational literacy and numeracy (Nipun Project)",
  },
  {
    id: "samagra-shiksha",
    name: "Samagra Shiksha",
    alignment: "Child-friendly schools and digital classrooms",
  },
  {
    id: "poshan",
    name: "Saksham Anganwadi and Poshan 2.0",
    alignment: "Anganwadi development and nutrition training",
  },
  {
    id: "tb-mukt",
    name: "Pradhan Mantri TB Mukt Bharat Abhiyaan (Ni-kshay Mitra)",
    alignment: "Nutrition kits for TB patients",
  },
  {
    id: "jal-shakti",
    name: "Jal Shakti Abhiyan: Catch the Rain",
    alignment: "Rainwater harvesting wells and pond development",
  },
  { id: "sbm-g", name: "Swachh Bharat Mission (Grameen)", alignment: "Liquid and plastic waste management" },
  { id: "fit-india", name: "Fit India Movement", alignment: "Open-air community gyms" },
];

export const galleryImages = Array.from({ length: 9 }, (_, i) => ({
  src: `/images/org/gallery/glimpse-${String(i + 1).padStart(2, "0")}.png`,
  alt: `Glimpse of a Sahyog Vikas Foundation project site, photo ${i + 1} of 9`,
}));

export const waysToPartner = [
  {
    id: "csr",
    title: "Through CSR",
    description:
      "Partner for intensive community engagement projects to achieve the highest social return on investment.",
    href: "/get-involved/corporate-partnership",
  },
  {
    id: "resources",
    title: "Donate resources",
    description: "Support by providing materials, books, or equipment.",
    href: "/contact",
  },
  {
    id: "volunteer",
    title: "Volunteer",
    description: "Give your time and skills to programmes in schools and villages.",
    href: "/get-involved/volunteer",
  },
  {
    id: "schools",
    title: "School partnership",
    description: "Bring our education and infrastructure programmes to your school.",
    href: "/get-involved/school-partnership",
  },
];
