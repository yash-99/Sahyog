import type { LinkRef, NavItem } from "@/lib/types/content";

/** Main navigation (FR-003). Phase 2 moves this to the database (NavigationItem); this file becomes seed data. */
export const mainNavigation: NavItem[] = [
  {
    label: "About",
    children: [
      { label: "About Us", href: "/about" },
      { label: "Leadership", href: "/about/leadership" },
      { label: "Advisors", href: "/about/advisors" },
      { label: "Our People", href: "/about/our-people" },
      { label: "Reach & Presence", href: "/about/reach" },
      { label: "Milestones", href: "/about/milestones" },
      { label: "Good Governance", href: "/about/governance" },
    ],
  },
  {
    label: "Our Work",
    children: [
      { label: "All Thrust Areas", href: "/our-work" },
      { label: "Education", href: "/our-work/education" },
      { label: "Health", href: "/our-work/health" },
      { label: "Water Conservation", href: "/our-work/water-conservation" },
      { label: "Waste Management", href: "/our-work/waste-management" },
      { label: "Environment Conservation", href: "/our-work/environment-conservation" },
      { label: "Infrastructure Development", href: "/our-work/infrastructure-development" },
      { label: "Community Development", href: "/our-work/community-development" },
    ],
  },
  {
    label: "Campaigns",
    children: [
      { label: "Current Campaigns", href: "/campaigns" },
      { label: "Campaign Archive", href: "/campaigns/archive" },
    ],
  },
  {
    label: "Get Involved",
    children: [
      { label: "Ways to Get Involved", href: "/get-involved" },
      { label: "CSR Partnership", href: "/get-involved/corporate-partnership" },
      { label: "Volunteer", href: "/get-involved/volunteer" },
      { label: "Internships", href: "/get-involved/internship" },
      { label: "School Partnership", href: "/get-involved/school-partnership" },
      { label: "Careers", href: "/careers" },
    ],
  },
  {
    label: "Media Centre",
    children: [
      { label: "Stories of Change", href: "/stories" },
      { label: "Blog", href: "/blog" },
      { label: "Press Releases", href: "/press" },
      { label: "Media Coverage", href: "/media-coverage" },
      { label: "Films", href: "/films" },
      { label: "Events", href: "/events" },
      { label: "Gallery", href: "/gallery" },
    ],
  },
  {
    label: "Resource Centre",
    children: [
      { label: "Annual Reports & Newsletters", href: "/resources" },
      { label: "Policies & Financials", href: "/about/governance" },
      { label: "Newsletter Sign-up", href: "/newsletter" },
    ],
  },
  { label: "Contact Us", href: "/contact" },
];

export const getInvolvedCta: LinkRef = { label: "Get Involved", href: "/get-involved" };

export const footerQuickLinks: LinkRef[] = [
  { label: "About Us", href: "/about" },
  { label: "Our Work", href: "/our-work" },
  { label: "Campaigns", href: "/campaigns" },
  { label: "Stories of Change", href: "/stories" },
  { label: "Careers", href: "/careers" },
  { label: "Annual Reports", href: "/resources" },
  { label: "Contact Us", href: "/contact" },
];

export const footerLegalLinks: LinkRef[] = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Cookie Settings", href: "/cookies" },
];
